import pg from 'pg';
import { randomBytes, createHash, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const { Pool } = pg;
const scrypt = promisify(scryptCallback);
const SESSION_COOKIE = 'ag_session';
const SESSION_MS = 8 * 60 * 60 * 1000;
const accounts = [
  ['administrador01','Administrador','Administrador'],
  ['gerente01','Gerencia','Gerencia'],
  ['rrhh01','Recursos Humanos','Recursos Humanos'],
  ['host01','HOST / Anfitrión','HOST / Anfitrión'],
  ['camarero01','Camarero','Camarero'],
  ['cocina01','Cocina','Cocina'],
  ['caja01','Caja','Caja'],
  ['almacen01','Almacén','Almacén'],
  ['contabilidad01','Contabilidad','Contabilidad'],
  ['limpieza01','Limpieza','Limpieza'],
  ['delivery01','Delivery','Delivery'],
];

function pool() {
  if (!process.env.DATABASE_URL) throw new Error('Database not configured');
  if (!globalThis.__asiaGourmetPool) globalThis.__asiaGourmetPool = new Pool({
    connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000, ssl: process.env.DATABASE_URL.includes('localhost') ? undefined : { rejectUnauthorized: false }
  });
  return globalThis.__asiaGourmetPool;
}
const hash = value => createHash('sha256').update(value).digest('hex');
async function passwordHash(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return 'scrypt$' + salt + '$' + Buffer.from(key).toString('hex');
}
async function verifyPassword(password, stored) {
  const [kind, salt, expected] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !salt || !expected) return false;
  const actual = Buffer.from(await scrypt(password, salt, 64));
  const target = Buffer.from(expected, 'hex');
  return actual.length === target.length && timingSafeEqual(actual, target);
}
function cookies(req) {
  return Object.fromEntries(String(req.headers.cookie || '').split(';').map(v => v.trim()).filter(Boolean).map(v => {
    const i = v.indexOf('='); return [v.slice(0, i), decodeURIComponent(v.slice(i + 1))];
  }));
}
function setSessionCookie(res, token, maxAge) {
  res.setHeader('Set-Cookie', SESSION_COOKIE + '=' + encodeURIComponent(token || '') +
    '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + maxAge);
}
function safeUser(row) {
  return { username: row.username, displayName: row.display_name, role: row.role, mustChangePassword: row.must_change_password };
}
async function currentUser(req, db) {
  const token = cookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const result = await db.query(
    'SELECT u.id,u.username,u.display_name,u.role,u.must_change_password FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',
    [hash(token)]
  );
  return result.rows[0] || null;
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST'].includes(req.method)) { res.setHeader('Allow','GET, POST'); return res.status(405).json({error:'Method not allowed'}); }
  let db;
  try {
    db = pool();
    const action = req.method === 'GET' ? 'me' : String(req.body?.action || '');
    if (action === 'bootstrap' && req.method === 'POST') {
      const supplied = String(req.headers.authorization || '').replace(/^Bearer\s+/i,'');
      const configured = process.env.AUTH_BOOTSTRAP_TOKEN || '';
      if (!configured || !supplied || supplied.length !== configured.length || !timingSafeEqual(Buffer.from(supplied),Buffer.from(configured))) return res.status(401).json({error:'Unauthorized'});
      const initialPassword = process.env.INITIAL_USER_PASSWORD || '';
      if (initialPassword.length < 8) return res.status(503).json({error:'Initial password is not configured.'});
      await db.query('BEGIN');
      try {
        for (const [username,displayName,role] of accounts) {
          const exists = await db.query('SELECT id FROM app_users WHERE username=$1',[username]);
          if (!exists.rowCount) await db.query(
            'INSERT INTO app_users(username,display_name,role,password_hash,must_change_password) VALUES($1,$2,$3,$4,TRUE)',
            [username,displayName,role,await passwordHash(initialPassword)]
          );
        }
        await db.query('COMMIT');
      } catch (e) { await db.query('ROLLBACK'); throw e; }
      return res.status(200).json({ok:true,createdOrExisting:accounts.length,message:'Initial accounts provisioned. Existing accounts were not reset.'});
    }
    if (action === 'login' && req.method === 'POST') {
      const username = String(req.body?.username || '').trim().toLowerCase();
      const password = String(req.body?.password || '');
      if (!/^[a-z0-9_]{3,40}$/.test(username) || password.length > 256) return res.status(400).json({error:'Invalid username or password.'});
      const found = await db.query('SELECT * FROM app_users WHERE username=$1 AND is_active=TRUE',[username]);
      if (!found.rowCount || !(await verifyPassword(password,found.rows[0].password_hash))) return res.status(401).json({error:'Usuario o contraseña incorrectos.'});
      const user = found.rows[0];
      const token = randomBytes(32).toString('base64url');
      await db.query('INSERT INTO app_sessions(user_id,token_hash,expires_at) VALUES($1,$2,NOW()+INTERVAL \'8 hours\')',[user.id,hash(token)]);
      await db.query('UPDATE app_users SET last_login_at=NOW() WHERE id=$1',[user.id]);
      setSessionCookie(res,token,SESSION_MS/1000);
      return res.status(200).json({ok:true,user:safeUser(user)});
    }
    if (action === 'me' && req.method === 'GET') {
      const user = await currentUser(req,db);
      if (!user) return res.status(401).json({authenticated:false});
      return res.status(200).json({authenticated:true,user:safeUser(user)});
    }
    if (action === 'change-password' && req.method === 'POST') {
      const user = await currentUser(req,db);
      if (!user) return res.status(401).json({error:'Session expired.'});
      const password = String(req.body?.newPassword || '');
      if (password.length < 10 || password.length > 256) return res.status(400).json({error:'La nueva contraseña debe tener al menos 10 caracteres.'});
      await db.query('UPDATE app_users SET password_hash=$1,must_change_password=FALSE,updated_at=NOW() WHERE id=$2',[await passwordHash(password),user.id]);
      return res.status(200).json({ok:true});
    }
    if (action === 'logout' && req.method === 'POST') {
      const token = cookies(req)[SESSION_COOKIE];
      if (token) await db.query('DELETE FROM app_sessions WHERE token_hash=$1',[hash(token)]);
      setSessionCookie(res,'',0);
      return res.status(200).json({ok:true});
    }
    return res.status(400).json({error:'Unknown action.'});
  } catch (error) {
    console.error('Asia Gourmet auth error:', error?.message || 'unknown');
    return res.status(503).json({error:'Authentication service temporarily unavailable. Check database setup and apply the authentication migration.'});
  }
}
