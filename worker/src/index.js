const ROLES = ['Administrador','Gerencia','Recursos Humanos','HOST / Anfitrión','Camarero','Cocina','Caja','Almacén','Contabilidad','Limpieza','Delivery'];
const enc = new TextEncoder();
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
const id = () => crypto.randomUUID();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
async function digest(value){ return b64(await crypto.subtle.digest('SHA-256',enc.encode(value))); }
async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  return b64(await crypto.subtle.deriveBits({name:'PBKDF2',salt:unb64(salt),iterations:310000,hash:'SHA-256'},key,256));
}
function validPassword(p){return typeof p==='string' && p.length>=12 && p.length<=128;}
function cors(request,env){
  const origin=request.headers.get('Origin')||'';
  const allowed=(env.ALLOWED_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(!allowed.includes(origin)) return {};
  return {'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type,authorization','vary':'Origin'};
}
async function body(request){try{return await request.json()}catch{return null}}
async function currentUser(request,env){
  const token=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token) return null;
  const tokenHash=await digest(token);
  return await env.DB.prepare(`SELECT u.id,u.username,u.display_name,u.role,u.is_primary_admin FROM auth_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.is_active=1`).bind(tokenHash).first();
}
async function audit(env,actor,action,targetType=null,targetId=null){
  await env.DB.prepare('INSERT INTO audit_log(actor_user_id,action,target_type,target_id) VALUES(?,?,?,?)').bind(actor||null,action,targetType,targetId).run();
}
export default {
 async fetch(request,env){
  const headers=cors(request,env);
  if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
  const url=new URL(request.url), path=url.pathname;
  try{
   if(path==='/health'&&request.method==='GET') return json({ok:true,service:'asia-gourmet-api'},200,headers);
   if(path==='/auth/bootstrap'&&request.method==='POST'){
    if(!env.BOOTSTRAP_SECRET) return json({error:'Bootstrap no configurado.'},503,headers);
    const data=await body(request);
    if(!data||data.secret!==env.BOOTSTRAP_SECRET) return json({error:'No autorizado.'},401,headers);
    const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM app_users').first();
    if(count.n!==0) return json({error:'El administrador principal ya fue creado.'},409,headers);
    if(!/^[a-zA-Z0-9._-]{4,40}$/.test(data.username||'')||!validPassword(data.password)||!data.displayName) return json({error:'Datos inválidos. Usuario 4-40 caracteres y contraseña de al menos 12.'},400,headers);
    const salt=b64(crypto.getRandomValues(new Uint8Array(16))), hash=await passwordHash(data.password,salt), userId=id();
    await env.DB.prepare('INSERT INTO app_users(id,username,display_name,role,password_salt,password_hash,is_primary_admin) VALUES(?,?,?,\'Administrador\',?,?,1)').bind(userId,data.username,data.displayName,salt,hash).run();
    await audit(env,userId,'BOOTSTRAP_PRIMARY_ADMIN','app_users',userId);
    return json({ok:true,message:'Administrador principal creado. Inicie sesión.'},201,headers);
   }
   if(path==='/auth/login'&&request.method==='POST'){
    const data=await body(request);
    if(!data||typeof data.username!=='string'||typeof data.password!=='string') return json({error:'Usuario y contraseña requeridos.'},400,headers);
    const user=await env.DB.prepare('SELECT * FROM app_users WHERE username=? COLLATE NOCASE AND is_active=1').bind(data.username).first();
    if(!user) return json({error:'Credenciales incorrectas.'},401,headers);
    const candidate=await passwordHash(data.password,user.password_salt);
    if(candidate!==user.password_hash) return json({error:'Credenciales incorrectas.'},401,headers);
    const token=b64(crypto.getRandomValues(new Uint8Array(32))), tokenHash=await digest(token);
    await env.DB.prepare('INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,datetime(\'now\',\'+12 hours\'))').bind(id(),user.id,tokenHash).run();
    await audit(env,user.id,'LOGIN');
    return json({token,expiresIn:43200,user:{id:user.id,username:user.username,displayName:user.display_name,role:user.role,isPrimaryAdmin:!!user.is_primary_admin}},200,headers);
   }
   const user=await currentUser(request,env);
   if(!user) return json({error:'Sesión inválida o expirada.'},401,headers);
   if(path==='/auth/me'&&request.method==='GET') return json({user:{id:user.id,username:user.username,displayName:user.display_name,role:user.role,isPrimaryAdmin:!!user.is_primary_admin}},200,headers);
   if(path==='/auth/logout'&&request.method==='POST'){
    const token=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'');
    await env.DB.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await digest(token)).run();
    return json({ok:true},200,headers);
   }
   if(path==='/admin/users'&&request.method==='GET'){
    if(user.role!=='Administrador') return json({error:'Permiso insuficiente.'},403,headers);
    const rows=await env.DB.prepare('SELECT id,username,display_name,role,is_active,is_primary_admin,created_at FROM app_users ORDER BY is_primary_admin DESC,display_name').all();
    return json({users:rows.results},200,headers);
   }
   if(path==='/admin/users'&&request.method==='POST'){
    if(user.role!=='Administrador') return json({error:'Permiso insuficiente.'},403,headers);
    const data=await body(request);
    if(!data||!/^[a-zA-Z0-9._-]{4,40}$/.test(data.username||'')||!validPassword(data.password)||!data.displayName||!ROLES.includes(data.role)||data.isPrimaryAdmin) return json({error:'Datos de usuario inválidos.'},400,headers);
    const salt=b64(crypto.getRandomValues(new Uint8Array(16))), hash=await passwordHash(data.password,salt), userId=id();
    try{await env.DB.prepare('INSERT INTO app_users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').bind(userId,data.username,data.displayName,data.role,salt,hash).run();}
    catch{return json({error:'No se pudo crear. Verifique que el usuario no exista.'},409,headers);}
    await audit(env,user.id,'CREATE_USER','app_users',userId);
    return json({ok:true,id:userId},201,headers);
   }
   return json({error:'Ruta no encontrada.'},404,headers);
  }catch(e){return json({error:'Error interno del servidor.'},500,headers);}
 }
};
