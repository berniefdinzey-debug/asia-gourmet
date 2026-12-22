import pg from 'pg';
import {getSessionUser} from '../server/session.js';
const {Pool}=pg;
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}

function buildReportQuery(period,isDemo){
 const flag=isDemo?'TRUE':'FALSE';
 return `
  SELECT module,COUNT(*)::int AS records,COALESCE(SUM(amount),0)::numeric(14,2) AS amount
  FROM (
   SELECT 'Comandas'::text AS module,total AS amount,created_at
   FROM sales_orders WHERE COALESCE(is_demo,FALSE)=${flag}
   UNION ALL
   SELECT 'Cobros'::text AS module,amount,created_at
   FROM sales_payments WHERE COALESCE(is_demo,FALSE)=${flag}
   UNION ALL
   SELECT module,
    CASE
     WHEN regexp_replace(COALESCE(payload->>'Total',''),'[^0-9.]','','g') ~ '^[0-9]+([.][0-9]+)?
      THEN regexp_replace(COALESCE(payload->>'Total',''),'[^0-9.]','','g')::numeric
     WHEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g') ~ '^[0-9]+(\\\\.[0-9]+)?$'
      THEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g')::numeric
     ELSE 0 END AS amount,created_at
   FROM app_records
   WHERE module IN ('Gastos','Ingresos')
     AND COALESCE((payload->>'DEMO')::boolean,FALSE)=${flag}
  ) activity
  WHERE created_at>=date_trunc('${period}',NOW())
  GROUP BY module ORDER BY module
 `;
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(),actor=await getSessionUser(req,res,db);
  if(!actor)return res.status(401).json({error:'Session expired.'});
  if(!['Administrador','Gerencia','Contabilidad'].includes(actor.role))return res.status(403).json({error:'No tienes permiso para consultar reportes.'});

  const [month,today,demoMonth,demoToday,examples]=await Promise.all([
   db.query(buildReportQuery('month',false)),
   db.query(buildReportQuery('day',false)),
   db.query(buildReportQuery('month',true)),
   db.query(buildReportQuery('day',true)),
   db.query("SELECT module,record_key,payload FROM app_records WHERE COALESCE((payload->>'DEMO')::boolean,FALSE)=TRUE AND module IN ('Ingresos','Gastos','Reportes fiscales') ORDER BY module,record_key LIMIT 20")
  ]);
  return res.status(200).json({
   month:month.rows,
   today:today.rows,
   demoMonth:demoMonth.rows,
   demoToday:demoToday.rows,
   examples:examples.rows.map(row=>({module:row.module,...row.payload})),
   generatedAt:new Date().toISOString(),
   currency:'DOP'
  });
 }catch(error){
  console.error('Asia Gourmet reports error:',error?.message||'unknown');
  return res.status(503).json({error:'No se pudieron generar los reportes.'});
 }
}

      THEN regexp_replace(COALESCE(payload->>'Total',''),'[^0-9.]','','g')::numeric
     WHEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g') ~ '^[0-9]+([.][0-9]+)?
      THEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g')::numeric
     ELSE 0 END AS amount,created_at
   FROM app_records
   WHERE module IN ('Gastos','Ingresos')
     AND COALESCE((payload->>'DEMO')::boolean,FALSE)=${flag}
  ) activity
  WHERE created_at>=date_trunc('${period}',NOW())
  GROUP BY module ORDER BY module
 `;
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(),actor=await getSessionUser(req,res,db);
  if(!actor)return res.status(401).json({error:'Session expired.'});
  if(!['Administrador','Gerencia','Contabilidad'].includes(actor.role))return res.status(403).json({error:'No tienes permiso para consultar reportes.'});

  const [month,today,demoMonth,demoToday,examples]=await Promise.all([
   db.query(buildReportQuery('month',false)),
   db.query(buildReportQuery('day',false)),
   db.query(buildReportQuery('month',true)),
   db.query(buildReportQuery('day',true)),
   db.query("SELECT module,record_key,payload FROM app_records WHERE COALESCE((payload->>'DEMO')::boolean,FALSE)=TRUE AND module IN ('Ingresos','Gastos','Reportes fiscales') ORDER BY module,record_key LIMIT 20")
  ]);
  return res.status(200).json({
   month:month.rows,
   today:today.rows,
   demoMonth:demoMonth.rows,
   demoToday:demoToday.rows,
   examples:examples.rows.map(row=>({module:row.module,...row.payload})),
   generatedAt:new Date().toISOString(),
   currency:'DOP'
  });
 }catch(error){
  console.error('Asia Gourmet reports error:',error?.message||'unknown');
  return res.status(503).json({error:'No se pudieron generar los reportes.'});
 }
}

      THEN regexp_replace(COALESCE(payload->>'Monto',''),'[^0-9.]','','g')::numeric
     ELSE 0 END AS amount,created_at
   FROM app_records
   WHERE module IN ('Gastos','Ingresos')
     AND COALESCE((payload->>'DEMO')::boolean,FALSE)=${flag}
  ) activity
  WHERE created_at>=date_trunc('${period}',NOW())
  GROUP BY module ORDER BY module
 `;
}

export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool(),actor=await getSessionUser(req,res,db);
  if(!actor)return res.status(401).json({error:'Session expired.'});
  if(!['Administrador','Gerencia','Contabilidad'].includes(actor.role))return res.status(403).json({error:'No tienes permiso para consultar reportes.'});

  const [month,today,demoMonth,demoToday,examples]=await Promise.all([
   db.query(buildReportQuery('month',false)),
   db.query(buildReportQuery('day',false)),
   db.query(buildReportQuery('month',true)),
   db.query(buildReportQuery('day',true)),
   db.query("SELECT module,record_key,payload FROM app_records WHERE COALESCE((payload->>'DEMO')::boolean,FALSE)=TRUE AND module IN ('Ingresos','Gastos','Reportes fiscales') ORDER BY module,record_key LIMIT 20")
  ]);
  return res.status(200).json({
   month:month.rows,
   today:today.rows,
   demoMonth:demoMonth.rows,
   demoToday:demoToday.rows,
   examples:examples.rows.map(row=>({module:row.module,...row.payload})),
   generatedAt:new Date().toISOString(),
   currency:'DOP'
  });
 }catch(error){
  console.error('Asia Gourmet reports error:',error?.message||'unknown');
  return res.status(503).json({error:'No se pudieron generar los reportes.'});
 }
}
