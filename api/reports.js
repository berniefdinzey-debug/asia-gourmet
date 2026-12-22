import pg from 'pg';
import {createHash} from 'node:crypto';
const {Pool}=pg,hash=v=>createHash('sha256').update(v).digest('hex');
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
function cookie(req){const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ag_session='));if(!p)return '';try{return decodeURIComponent(p.slice(10));}catch{return '';}}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(),token=cookie(req);if(!token)return res.status(401).json({error:'Session expired.'});
  const auth=await db.query('SELECT u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',[hash(token)]);
  const role=auth.rows[0]?.role;if(!['Administrador','Gerencia','Contabilidad'].includes(role))return res.status(403).json({error:'No tienes permiso para consultar reportes.'});
  const buildReportQuery=period=>`
   SELECT module,COUNT(*)::int AS records,COALESCE(SUM(amount),0)::numeric(14,2) AS amount
   FROM (
    SELECT 'Comandas'::text AS module,total AS amount,created_at FROM sales_orders WHERE is_demo=FALSE
    UNION ALL
    SELECT 'Cobros'::text AS module,amount,created_at FROM sales_payments WHERE is_demo=FALSE
    UNION ALL
    SELECT module,
     CASE
      WHEN payload->>'Total' ~ '^[0-9]+(\\\\.[0-9]+)?$' THEN (payload->>'Total')::numeric
      WHEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g') ~ '^[0-9]+(\\\\.[0-9]+)?$'
       THEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g')::numeric
      ELSE 0 END AS amount,created_at
    FROM app_records WHERE module IN ('Gastos','Ingresos') AND COALESCE((payload->>'DEMO')::boolean,FALSE)=FALSE
   ) activity
   WHERE created_at>=date_trunc('${period}',NOW())
   GROUP BY module ORDER BY module
  `;
  const q=await db.query(buildReportQuery('month'));
  const today=await db.query(buildReportQuery('day'));
  const examples=await db.query("SELECT module,record_key,payload FROM app_records WHERE COALESCE((payload->>'DEMO')::boolean,FALSE)=TRUE AND module IN ('Ingresos','Gastos','Reportes fiscales') ORDER BY module,record_key LIMIT 20");
  return res.status(200).json({month:q.rows,today:today.rows,examples:examples.rows.map(row=>({module:row.module,...row.payload})),generatedAt:new Date().toISOString(),currency:'DOP'});
 }catch(error){console.error('Asia Gourmet reports error:',error?.message||'unknown');return res.status(503).json({error:'No se pudieron generar los reportes.'});}
}
