import pg from 'pg';
import {randomUUID} from 'node:crypto';
import {getSessionUser} from '../server/session.js';

const {Pool}=pg;
function pool(){
 if(!process.env.DATABASE_URL)throw new Error('Database not configured');
 if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});
 return globalThis.__asiaGourmetPool;
}
export default async function handler(req,res){
 if(req.method==='GET'){
  const id=String(req.query?.id||'');
  if(!id||id.length>80)return res.status(400).json({error:'Imagen no válida.'});
  try{
   const result=await pool().query('SELECT content_type,data FROM app_media WHERE id=$1',[id]);
   if(!result.rowCount)return res.status(404).end();
   res.setHeader('Content-Type',result.rows[0].content_type);
   res.setHeader('Cache-Control','public, max-age=31536000, immutable');
   res.setHeader('X-Content-Type-Options','nosniff');
   return res.status(200).send(result.rows[0].data);
  }catch(error){
   console.error('Asia Gourmet media read error:',error?.message||'unknown');
   return res.status(503).json({error:'No se pudo cargar la imagen.'});
  }
 }
 res.setHeader('Cache-Control','no-store');
 if(!['POST','DELETE'].includes(req.method)){res.setHeader('Allow','GET, POST, DELETE');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool();
  const user=await getSessionUser(req,res,db);
  if(!user)return res.status(401).json({error:'Session expired.'});
  if(user.role!=='Administrador')return res.status(403).json({error:'Solo el administrador puede administrar imágenes.'});
  if(req.method==='DELETE'){
   const id=String(req.body?.id||'');
   if(!id||id.length>80)return res.status(400).json({error:'Imagen no válida.'});
   await db.query('DELETE FROM app_media WHERE id=$1',[id]);
   return res.status(200).json({ok:true});
  }
  const type=String(req.body?.contentType||'');
  const encoded=String(req.body?.data||'');
  const allowed=new Set(['image/jpeg','image/png','image/webp']);
  if(!allowed.has(type))return res.status(415).json({error:'Usa una imagen JPG, PNG o WEBP.'});
  if(!encoded||encoded.length>3600000)return res.status(413).json({error:'La imagen es demasiado grande. Intenta con una foto más pequeña.'});
  const base64=encoded.replace(/^data:image\/(?:jpeg|png|webp);base64,/,'');
  const buffer=Buffer.from(base64,'base64');
  if(!buffer.length||buffer.length>2621440)return res.status(413).json({error:'La imagen debe pesar como máximo 2.5 MB.'});
  const id=randomUUID();
  const name=String(req.body?.fileName||'imagen').replace(/[^a-zA-Z0-9._-]/g,'_').slice(0,100)||'imagen';
  await db.query('INSERT INTO app_media(id,file_name,content_type,data,byte_size) VALUES($1,$2,$3,$4,$5)',[id,name,type,buffer,buffer.length]);
  return res.status(201).json({ok:true,id,url:'/api/media?id='+encodeURIComponent(id),size:buffer.length});
 }catch(error){
  console.error('Asia Gourmet media write error:',error?.message||'unknown');
  return res.status(503).json({error:'No se pudo guardar la imagen.'});
 }
}
