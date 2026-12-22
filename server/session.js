import {createHash} from 'node:crypto';

const SESSION_MS=8*60*60*1000;
const hash=value=>createHash('sha256').update(value).digest('hex');

export function normalizeRole(value){
  const raw=String(value||'').trim();
  const key=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
  const aliases={
    'administrador':'Administrador',
    'operaciones / administrador':'Administrador',
    'operaciones/administrador':'Administrador',
    'gerencia':'Gerencia',
    'recursos humanos':'Recursos Humanos',
    'host / anfitrion':'HOST / Anfitrión',
    'camarero':'Camarero',
    'cocina':'Cocina',
    'caja':'Caja',
    'almacen':'Almacén',
    'contabilidad':'Contabilidad',
    'limpieza':'Limpieza',
    'delivery':'Delivery'
  };
  return aliases[key]||raw;
}

function sessionToken(req){
  const part=String(req.headers.cookie||'').split(';').map(value=>value.trim()).find(value=>value.startsWith('ag_session='));
  if(!part)return '';
  try{return decodeURIComponent(part.slice('ag_session='.length));}catch{return '';}
}

export async function getSessionUser(req,res,db){
  const token=sessionToken(req);
  if(!token)return null;
  const tokenHash=hash(token);
  const result=await db.query(
    'SELECT u.id,u.username,u.display_name,u.role,u.must_change_password FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',
    [tokenHash]
  );
  const user=result.rows[0];
  if(!user)return null;

  const renewed=await db.query(
    "UPDATE app_sessions SET expires_at=NOW()+INTERVAL '8 hours' WHERE token_hash=$1 AND expires_at>NOW() RETURNING token_hash",
    [tokenHash]
  );
  if(!renewed.rowCount)return null;

  res.setHeader('Set-Cookie','ag_session='+encodeURIComponent(token)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+Math.floor(SESSION_MS/1000));
  return {...user,role:normalizeRole(user.role)};
}

// Role normalization is shared by API authorization and the authenticated client profile.
