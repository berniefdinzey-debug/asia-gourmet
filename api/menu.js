import pg from 'pg';
const {Pool}=pg;
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const q=await pool().query("SELECT payload FROM app_records WHERE module='Carta y precios' ORDER BY updated_at DESC LIMIT 500");
  const items=q.rows.map(x=>x.payload).filter(x=>x&&x.active!==false);
  return res.status(200).json({items});
 }catch(error){console.error('Asia Gourmet public menu error:',error?.message||'unknown');return res.status(503).json({error:'El menú no está disponible temporalmente.'});}
}
