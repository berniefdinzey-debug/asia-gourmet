import pg from 'pg';
const {Pool}=pg;
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
 try{
  const db=pool();
  const [menu,lobby]=await Promise.all([
   db.query("SELECT payload FROM app_records WHERE module='Carta y precios' ORDER BY updated_at DESC LIMIT 500"),
   db.query("SELECT record_key,payload FROM app_records WHERE module='Administración de imágenes' ORDER BY updated_at DESC LIMIT 100")
  ]);
  const items=menu.rows.map(x=>x.payload).filter(Boolean);
  const lobbyAssets={};
  for(const row of lobby.rows){const value=row.payload?.image??'';lobbyAssets[row.record_key]=value;}
  return res.status(200).json({items,lobbyAssets});
 }catch(error){console.error('Asia Gourmet public menu error:',error?.message||'unknown');return res.status(503).json({error:'El menú no está disponible temporalmente.'});}
}
