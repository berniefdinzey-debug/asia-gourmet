import pg from 'pg';
import {createHash} from 'node:crypto';
const {Pool}=pg,hash=v=>createHash('sha256').update(v).digest('hex');
function pool(){
 if(!process.env.DATABASE_URL)throw new Error('Database not configured');
 if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});
 return globalThis.__asiaGourmetPool;
}
function cookie(req){
 const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ag_session='));
 if(!p)return '';
 try{return decodeURIComponent(p.slice(10));}catch{return '';}
}
async function currentUser(req,db){
 const token=cookie(req);if(!token)return null;
 const q=await db.query(
  'SELECT u.id,u.username,u.display_name,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',
  [hash(token)]
 );
 return q.rows[0]||null;
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(),actor=await currentUser(req,db);
  if(!actor)return res.status(401).json({error:'Session expired.'});
  if(req.method==='GET'){
   const q=await db.query(
    'SELECT n.id,n.title,n.body,n.order_id,n.created_at,o.order_number,o.table_number FROM app_notifications n LEFT JOIN sales_orders o ON o.id=n.order_id WHERE n.recipient_user_id=$1 AND n.read_at IS NULL ORDER BY n.created_at DESC LIMIT 20',
    [actor.id]
   );
   return res.status(200).json({notifications:q.rows});
  }
  const action=String(req.body?.action||'');
  if(action==='notify-order'){
   const id=Number(req.body?.order_id);
   if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'Orden no válida.'});
   const order=await db.query(
    "SELECT o.id,o.order_number,o.table_number,o.status,o.picked_up_at,o.created_by,u.display_name AS waiter_name FROM sales_orders o LEFT JOIN app_users u ON u.id=o.created_by WHERE o.id=$1",
    [id]
   );
   if(!order.rowCount)return res.status(404).json({error:'No se encontró la orden.'});
   const row=order.rows[0];
   if(row.status!=='READY'||row.picked_up_at)return res.status(409).json({error:'La orden ya no está esperando recogida.'});
   if(!row.created_by)return res.status(409).json({error:'La orden no tiene un camarero asignado.'});
   const recent=await db.query(
    "SELECT id FROM app_notifications WHERE recipient_user_id=$1 AND order_id=$2 AND created_at>NOW()-INTERVAL '30 seconds' ORDER BY created_at DESC LIMIT 1",
    [row.created_by,id]
   );
   if(recent.rowCount)return res.status(200).json({ok:true,alreadySent:true,recipient:row.waiter_name||'camarero asignado',message:'Ya se envió un aviso reciente a '+(row.waiter_name||'el camarero asignado')+'.'});
   const mesa=row.table_number?'Mesa '+row.table_number:'orden '+row.order_number;
   const title='Orden lista para recoger';
   const body='La '+mesa+' ('+row.order_number+') está lista. Favor pasar a cocina a recogerla.';
   const saved=await db.query(
    'INSERT INTO app_notifications(recipient_user_id,order_id,created_by,title,body) VALUES($1,$2,$3,$4,$5) RETURNING id,created_at',
    [row.created_by,id,actor.id,title,body]
   );
   return res.status(201).json({ok:true,id:saved.rows[0].id,recipient:row.waiter_name||'camarero asignado',message:'Aviso enviado a '+(row.waiter_name||'el camarero asignado')+'.'});
  }
  if(action==='mark-read'){
   const id=Number(req.body?.id);
   if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'Aviso no válido.'});
   const q=await db.query('UPDATE app_notifications SET read_at=NOW() WHERE id=$1 AND recipient_user_id=$2 AND read_at IS NULL RETURNING id',[id,actor.id]);
   return res.status(200).json({ok:true,marked:Boolean(q.rowCount)});
  }
  return res.status(400).json({error:'Acción no válida.'});
 }catch(error){
  console.error('Asia Gourmet notifications error:',error?.message||'unknown');
  return res.status(503).json({error:'No se pudo consultar o enviar el aviso.'});
 }
}
