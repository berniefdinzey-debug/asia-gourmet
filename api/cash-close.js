import pg from 'pg';
import {createHash} from 'node:crypto';
const {Pool}=pg,hash=v=>createHash('sha256').update(v).digest('hex');
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
function cookie(req){const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ag_session='));if(!p)return '';try{return decodeURIComponent(p.slice(10));}catch{return '';}}
async function userFor(req,db){const token=cookie(req);if(!token)return null;const q=await db.query('SELECT u.id,u.username,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',[hash(token)]);return q.rows[0]||null;}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(),user=await userFor(req,db);
  if(!user)return res.status(401).json({error:'Session expired.'});
  if(!['Administrador','Gerencia','Caja'].includes(user.role))return res.status(403).json({error:'No tienes permiso para cerrar caja.'});
  if(req.method==='GET'){
   const [payments,orders,closures]=await Promise.all([
    db.query("SELECT payment_method,COUNT(*)::int AS transactions,COALESCE(SUM(amount),0)::numeric(14,2) AS amount FROM sales_payments WHERE is_demo=FALSE AND created_at>=date_trunc('day',NOW()) GROUP BY payment_method ORDER BY payment_method"),
    db.query("SELECT COUNT(*)::int AS orders,COALESCE(SUM(o.total-COALESCE(p.paid,0)),0)::numeric(14,2) AS pending FROM sales_orders o LEFT JOIN (SELECT sales_order_id,SUM(amount) paid FROM sales_payments GROUP BY sales_order_id) p ON p.sales_order_id=o.id WHERE o.is_demo=FALSE AND o.created_at>=date_trunc('day',NOW())"),
    db.query("SELECT record_key,payload,created_at FROM app_records WHERE module='Cierre de caja' AND created_at>=date_trunc('day',NOW()) ORDER BY created_at DESC")
   ]);
   return res.status(200).json({payments:payments.rows,orders:orders.rows[0],closures:closures.rows.map(x=>({...x.payload,id:x.record_key,created_at:x.created_at}))});
  }
  if(String(req.body?.action||'')!=='close')return res.status(400).json({error:'Acción no válida.'});
  const counted=Number(req.body?.counted_cash);
  if(!Number.isFinite(counted)||counted<0||counted>100000000)return res.status(400).json({error:'El efectivo contado no es válido.'});
  const expected=await db.query("SELECT COALESCE(SUM(amount),0)::numeric(14,2) AS amount FROM sales_payments WHERE is_demo=FALSE AND payment_method='CASH' AND created_at>=date_trunc('day',NOW())");
  const totals=await db.query("SELECT COUNT(*)::int AS transactions,COALESCE(SUM(amount),0)::numeric(14,2) AS amount FROM sales_payments WHERE is_demo=FALSE AND created_at>=date_trunc('day',NOW())");
  const cashExpected=Number(expected.rows[0].amount),totalPayments=Number(totals.rows[0].amount);
  const record={id:String(Date.now()),Responsable:user.username,Fecha:new Date().toISOString(),'Efectivo esperado':cashExpected,'Efectivo contado':counted,Diferencia:Number((counted-cashExpected).toFixed(2)),'Total cobrado':totalPayments,'Cantidad de cobros':Number(totals.rows[0].transactions),Observación:String(req.body?.notes||'').slice(0,500)};
  await db.query("INSERT INTO app_records(module,record_key,payload,created_by) VALUES('Cierre de caja',$1,$2::jsonb,$3)",[record.id,JSON.stringify(record),user.id]);
  return res.status(201).json({ok:true,closure:record});
 }catch(error){console.error('Asia Gourmet cash close error:',error?.message||'unknown');return res.status(503).json({error:'No se pudo realizar el cierre de caja.'});}
}
