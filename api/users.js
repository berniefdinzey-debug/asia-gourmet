import pg from 'pg';
import { createHash, randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
const {Pool}=pg, scrypt=promisify(scryptCallback);
const hash=v=>createHash('sha256').update(v).digest('hex');
const roles=["Administrador","Gerencia","Recursos Humanos","HOST / Anfitrión","Camarero","Cocina","Caja","Almacén","Contabilidad","Limpieza","Delivery"];
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
function cookie(req){const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ag_session='));if(!p)return '';try{return decodeURIComponent(p.slice(10));}catch{return '';}}
async function currentActor(req,db){const token=cookie(req);if(!token)return null;const q=await db.query("SELECT u.id,u.username,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE",[hash(token)]);return q.rows[0]||null;}
async function passwordHash(password){const salt=randomBytes(16).toString('hex');const key=await scrypt(password,salt,64);return 'scrypt$'+salt+'$'+Buffer.from(key).toString('hex');}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(), actor=await currentActor(req,db);
  if(!actor)return res.status(403).json({error:'Debes iniciar sesión para gestionar usuarios.'});
  const isAdmin=actor.role==='Administrador', isManager=actor.role==='Gerencia';
  if(!isAdmin&&!isManager)return res.status(403).json({error:'Solo administración o gerencia pueden registrar colaboradores.'});
  if(req.method==='GET'){
   const q=await db.query('SELECT id,username,display_name,role,is_active,must_change_password,last_login_at,created_at FROM app_users ORDER BY username');
   return res.status(200).json({users:q.rows});
  }
  const action=String(req.body?.action||'');
  if(action!=='create'&&!isAdmin)return res.status(403).json({error:'Solo el administrador puede editar, activar, desactivar o eliminar usuarios.'});
  if(action==='create'){
   const username=String(req.body?.username||'').trim().toLowerCase();
   const displayName=String(req.body?.displayName||'').trim();
   const role=String(req.body?.role||'');
   const password=String(req.body?.password||'');
   if(!/^[a-z0-9_]{3,40}$/.test(username)||!displayName||displayName.length>100||!roles.includes(role)||(!isAdmin&&['Administrador','Gerencia'].includes(role))||password.length<8||password.length>256)return res.status(400).json({error:'Revisa usuario, nombre, puesto y contraseña. Gerencia no puede crear cuentas administrativas.'});
   const q=await db.query('INSERT INTO app_users(username,display_name,role,password_hash,must_change_password,is_active) VALUES($1,$2,$3,$4,TRUE,TRUE) RETURNING id,username,display_name,role,is_active,must_change_password,last_login_at',[username,displayName,role,await passwordHash(password)]);
   return res.status(201).json({user:q.rows[0]});
  }
  const id=Number(req.body?.id);
  if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'Usuario no válido.'});
  if(action==='delete'){
   if(id===actor.id)return res.status(400).json({error:'No puedes eliminar tu propia cuenta.'});
   const target=await db.query('SELECT id,username,role FROM app_users WHERE id=$1',[id]);
   if(!target.rowCount)return res.status(404).json({error:'Usuario no encontrado.'});
   if(target.rows[0].role==='Administrador')return res.status(400).json({error:'La cuenta administrativa está protegida y no puede eliminarse desde este panel.'});
   await db.query('BEGIN');
   try{await db.query('DELETE FROM app_sessions WHERE user_id=$1',[id]);await db.query('DELETE FROM app_users WHERE id=$1',[id]);await db.query('COMMIT');}
   catch(error){await db.query('ROLLBACK');throw error;}
   return res.status(200).json({ok:true,id});
  }
  if(action==='set-active'){
   if(id===actor.id&&req.body?.active===false)return res.status(400).json({error:'No puedes desactivar tu propia cuenta.'});
   const q=await db.query('UPDATE app_users SET is_active=$1,updated_at=NOW() WHERE id=$2 AND NOT (username=$3 AND role=$4) RETURNING id,username,display_name,role,is_active,must_change_password,last_login_at',[Boolean(req.body?.active),id,actor.username,'Administrador']);
   if(!q.rowCount)return res.status(400).json({error:'No se puede desactivar la cuenta administrativa protegida.'});
   return res.status(200).json({user:q.rows[0]});
  }
  if(action==='update-role'){
   const role=String(req.body?.role||'');
   if(!roles.includes(role))return res.status(400).json({error:'Puesto no válido.'});
   if(id===actor.id)return res.status(400).json({error:'No puedes cambiar tu propio puesto administrativo.'});
   const q=await db.query('UPDATE app_users SET role=$1,updated_at=NOW() WHERE id=$2 RETURNING id,username,display_name,role,is_active,must_change_password,last_login_at',[role,id]);
   if(!q.rowCount)return res.status(404).json({error:'Usuario no encontrado.'});
   return res.status(200).json({user:q.rows[0]});
  }
  if(action==='reset-password'){
   const password=String(req.body?.password||'');
   if(password.length<8||password.length>256)return res.status(400).json({error:'La contraseña debe tener al menos 8 caracteres.'});
   const q=await db.query('UPDATE app_users SET password_hash=$1,must_change_password=TRUE,updated_at=NOW() WHERE id=$2 RETURNING id,username,display_name,role,is_active,must_change_password,last_login_at',[await passwordHash(password),id]);
   if(!q.rowCount)return res.status(404).json({error:'Usuario no encontrado.'});
   return res.status(200).json({user:q.rows[0]});
  }
  return res.status(400).json({error:'Acción no válida.'});
 }catch(error){if(error?.code==='23505')return res.status(409).json({error:'Ese nombre de usuario ya existe.'});console.error('Asia Gourmet users error:',error?.message||'unknown');return res.status(503).json({error:'No se pudo gestionar el usuario.'});}
}
