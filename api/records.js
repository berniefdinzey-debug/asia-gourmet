import pg from 'pg';
import { createHash } from 'node:crypto';

const { Pool } = pg;
const hash = value => createHash('sha256').update(value).digest('hex');
const modulesByRole = {
  'Administrador': ['*'],
  'Gerencia': ['Resumen','Punto de venta','Mesas','Pedidos','Reservaciones','Lista de espera','Comandas','Preparación','Cuentas pendientes','Cobros','Cierre de caja','Caja','Cuentas bancarias','Carta y precios','Mis cuentas','Menú QR','Inventario','Existencias','Entradas y salidas','Alertas de stock','Ingresos','Gastos','Reportes','Reportes fiscales','Personal','Turnos','Asistencia','Usuarios y permisos','Operaciones','Órdenes de entrega','Repartidores'],
  'Recursos Humanos': ['Personal','Turnos','Asistencia'],
  'HOST / Anfitrión': ['Mesas','Reservaciones','Lista de espera'],
  'Camarero': ['Mesas','Mis mesas','Punto de venta','Nueva orden','Mis cuentas','Pedidos'],
  'Cocina': ['Comandas','Preparación'],
  'Caja': ['Caja','Cuentas pendientes','Cobros','Cierre de caja','Cuentas bancarias'],
  'Almacén': ['Inventario','Existencias','Entradas y salidas','Alertas de stock'],
  'Contabilidad': ['Ingresos','Gastos','Reportes','Reportes fiscales','Cobros','Cierre de caja'],
  'Limpieza': ['Mesas pendientes','En limpieza','Mesas'],
  'Delivery': ['Órdenes de entrega','Repartidores']
};
const allowedModules = new Set(Object.values(modulesByRole).flat().filter(x => x !== '*'));
function pool() {
  if (!process.env.DATABASE_URL) throw new Error('Database not configured');
  if (!globalThis.__asiaGourmetPool) globalThis.__asiaGourmetPool = new Pool({
    connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000
  });
  return globalThis.__asiaGourmetPool;
}
function getCookie(req) {
  const part = String(req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('ag_session='));
  if (!part) return '';
  try { return decodeURIComponent(part.slice('ag_session='.length)); } catch { return ''; }
}
async function getUser(req, db) {
  const token = getCookie(req);
  if (!token) return null;
  const result = await db.query(
    'SELECT u.id,u.username,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',
    [hash(token)]
  );
  return result.rows[0] || null;
}
function canAccess(user, module) {
  const allowed = modulesByRole[user.role] || [];
  return allowed.includes('*') || allowed.includes(module);
}
function canWrite(user, module, action) {
  if (['Cuentas bancarias','Carta y precios','Usuarios y permisos'].includes(module)) {
    return user.role === 'Administrador';
  }
  if (canAccess(user, module)) return true;
  // A waiter may submit new tickets to the kitchen and cashier, but cannot edit existing records.
  return (user.role === 'Camarero' && action === 'upsert' && ['Comandas','Cuentas pendientes'].includes(module)) ||
    (user.role === 'Cocina' && action === 'upsert' && module === 'Cuentas pendientes');
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const db = pool();
    const user = await getUser(req, db);
    if (!user) return res.status(401).json({ error: 'Session expired.' });
    if (req.method === 'GET') {
      const module = String(req.query?.module || '');
      if (!module || !allowedModules.has(module) || !canAccess(user, module)) {
        return res.status(403).json({ error: 'You do not have access to this module.' });
      }
      const result = await db.query(
        'SELECT record_key,payload,created_at,updated_at FROM app_records WHERE module=$1 ORDER BY updated_at DESC LIMIT 500',
        [module]
      );
      return res.status(200).json({ ok: true, module, records: result.rows.map(row => ({
        id: row.record_key, ...row.payload, _createdAt: row.created_at, _updatedAt: row.updated_at
      })) });
    }
    const action = String(req.body?.action || '');
    const module = String(req.body?.module || '');
    if (!module || !allowedModules.has(module) || !canWrite(user, module, action)) {
      return res.status(403).json({ error: 'You do not have permission to change this module.' });
    }
    if (action === 'upsert') {
      const record = req.body?.record;
      if (!record || typeof record !== 'object' || Array.isArray(record)) return res.status(400).json({ error: 'Invalid record.' });
      const key = String(record.id || '');
      if (!key || key.length > 100) return res.status(400).json({ error: 'Invalid record ID.' });
      if (user.role === 'Camarero' && ['Comandas','Cuentas pendientes'].includes(module)) {
        const existing = await db.query('SELECT 1 FROM app_records WHERE module=$1 AND record_key=$2',[module,key]);
        if (existing.rowCount) return res.status(403).json({ error: 'A waiter can only submit new orders.' });
      }
      const payload = { ...record, id: key };
      delete payload._createdAt;
      delete payload._updatedAt;
      if (Buffer.byteLength(JSON.stringify(payload)) > 64000) return res.status(413).json({ error: 'Record is too large.' });
      const result = await db.query(
        `INSERT INTO app_records(module,record_key,payload,created_by)
         VALUES($1,$2,$3::jsonb,$4)
         ON CONFLICT(module,record_key) DO UPDATE SET payload=EXCLUDED.payload, updated_at=NOW()
         RETURNING record_key,payload,created_at,updated_at`,
        [module,key,JSON.stringify(payload),user.id]
      );
      const row = result.rows[0];
      return res.status(200).json({ ok: true, record: { id: row.record_key, ...row.payload, _createdAt: row.created_at, _updatedAt: row.updated_at } });
    }
    if (action === 'delete') {
      const key = String(req.body?.id || '');
      if (!key || key.length > 100) return res.status(400).json({ error: 'Invalid record ID.' });
      await db.query('DELETE FROM app_records WHERE module=$1 AND record_key=$2',[module,key]);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: 'Unknown action.' });
  } catch (error) {
    console.error('Asia Gourmet records error:', error?.message || 'unknown');
    return res.status(503).json({ error: 'No fue posible guardar o consultar los registros.' });
  }
}
