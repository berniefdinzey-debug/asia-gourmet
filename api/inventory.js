import pg from 'pg';
import {createHash} from 'node:crypto';
const {Pool}=pg, hash=v=>createHash('sha256').update(v).digest('hex');
const writeRoles=['Administrador','Gerencia','Almacén'];
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
function cookie(req){const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ag_session='));if(!p)return '';try{return decodeURIComponent(p.slice(10));}catch{return '';}}
async function userFor(req,db){const token=cookie(req);if(!token)return null;const q=await db.query('SELECT u.id,u.username,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',[hash(token)]);return q.rows[0]||null;}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
 const db=pool();
 try{
  const user=await userFor(req,db);if(!user)return res.status(401).json({error:'Session expired.'});
  if(!['Administrador','Gerencia','Almacén','Contabilidad'].includes(user.role))return res.status(403).json({error:'No tienes permiso para consultar inventario.'});
  if(req.method==='GET'){
   const [items,movements]=await Promise.all([
    db.query('SELECT id,name,category,unit,sku,current_stock,minimum_stock,track_inventory,active,notes,is_demo,created_at,updated_at FROM inventory_items WHERE active=TRUE ORDER BY name'),
    db.query('SELECT m.id,m.inventory_item_id,i.name AS item_name,m.movement_type,m.quantity,m.unit_cost,m.reference,m.notes,m.recorded_by,m.is_demo,m.created_at FROM stock_movements m JOIN inventory_items i ON i.id=m.inventory_item_id ORDER BY m.created_at DESC LIMIT 300')
   ]);
   return res.status(200).json({items:items.rows,movements:movements.rows});
  }
  if(!writeRoles.includes(user.role))return res.status(403).json({error:'Solo Administración, Gerencia o Almacén puede modificar inventario.'});
  const action=String(req.body?.action||'');
  if(action==='create-item'){
   const name=String(req.body?.name||'').trim(),category=String(req.body?.category||'').trim(),unit=String(req.body?.unit||'unidad').trim(),sku=String(req.body?.sku||'').trim()||null;
   const minimum=Number(req.body?.minimum_stock||0);
   if(!name||name.length>120||!unit||unit.length>40||!Number.isFinite(minimum)||minimum<0)return res.status(400).json({error:'Revisa el nombre, unidad y stock mínimo.'});
   const q=await db.query('INSERT INTO inventory_items(name,category,unit,sku,minimum_stock) VALUES($1,$2,$3,$4,$5) RETURNING *',[name,category||null,unit,sku,minimum]);
   return res.status(201).json({item:q.rows[0]});
  }
  if(action==='movement'){
   const id=Number(req.body?.item_id),qty=Number(req.body?.quantity),cost=req.body?.unit_cost===''||req.body?.unit_cost==null?null:Number(req.body.unit_cost);
   const type=String(req.body?.movement_type||''),allowed=['PURCHASE','SALE','LOSS','ADJUSTMENT_IN','ADJUSTMENT_OUT'];
   if(!Number.isSafeInteger(id)||id<=0||!Number.isFinite(qty)||qty<=0||qty>10000000||!allowed.includes(type)||cost!==null&&(!Number.isFinite(cost)||cost<0))return res.status(400).json({error:'Revisa producto, tipo, cantidad y costo.'});
   await db.query('BEGIN');
   try{
    const delta=['PURCHASE','ADJUSTMENT_IN'].includes(type)?qty:-qty;
    const item=await db.query('UPDATE inventory_items SET current_stock=current_stock+$1,updated_at=NOW() WHERE id=$2 AND active=TRUE AND current_stock+$1>=0 RETURNING id,name,current_stock,minimum_stock',[delta,id]);
    if(!item.rowCount)throw new Error('No existe el producto o el movimiento dejaría existencias negativas.');
    const movement=await db.query('INSERT INTO stock_movements(inventory_item_id,movement_type,quantity,unit_cost,reference,notes,recorded_by) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[id,type,qty,cost,String(req.body?.reference||'').slice(0,120)||null,String(req.body?.notes||'').slice(0,500)||null,user.username]);
    await db.query('COMMIT');
    return res.status(201).json({item:item.rows[0],movement:movement.rows[0]});
   }catch(error){await db.query('ROLLBACK');return res.status(400).json({error:error.message||'No se pudo registrar el movimiento.'});}
  }
  if(action==='deactivate-item'){
   const id=Number(req.body?.id);if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'Producto no válido.'});
   const q=await db.query('UPDATE inventory_items SET active=FALSE,updated_at=NOW() WHERE id=$1 RETURNING id',[id]);
   return res.status(q.rowCount?200:404).json({ok:Boolean(q.rowCount)});
  }
  return res.status(400).json({error:'Acción no válida.'});
 }catch(error){if(error?.code==='23505')return res.status(409).json({error:'El código SKU ya existe.'});console.error('Asia Gourmet inventory error:',error?.message||'unknown');return res.status(503).json({error:'No se pudo consultar o guardar inventario.'});}
}
