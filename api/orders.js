import pg from 'pg';
import {createHash} from 'node:crypto';
const {Pool}=pg,hash=v=>createHash('sha256').update(v).digest('hex');
const statusIn={Pendiente:'PENDING','En preparación':'IN_PREPARATION',Listo:'READY',Entregado:'DELIVERED',Cancelado:'CANCELLED'};
const statusOut={PENDING:'Pendiente',IN_PREPARATION:'En preparación',READY:'Listo',DELIVERED:'Entregado',CANCELLED:'Cancelado'};
const methodIn={Efectivo:'CASH',Tarjeta:'CARD',Transferencia:'TRANSFER',Depósito:'DEPOSIT',CASH:'CASH',CARD:'CARD',TRANSFER:'TRANSFER',DEPOSIT:'DEPOSIT'};
function pool(){if(!process.env.DATABASE_URL)throw new Error('Database not configured');if(!globalThis.__asiaGourmetPool)globalThis.__asiaGourmetPool=new Pool({connectionString:process.env.DATABASE_URL,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});return globalThis.__asiaGourmetPool;}
function cookie(req){const p=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('ag_session='));if(!p)return '';try{return decodeURIComponent(p.slice(10));}catch{return '';}}
async function getUser(req,db){const token=cookie(req);if(!token)return null;const q=await db.query('SELECT u.id,u.username,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',[hash(token)]);return q.rows[0]||null;}
function orderView(row){
 const items=Array.isArray(row.items)?row.items:[];
 const total=Number(row.total||0),paid=(row.payments||[]).reduce((sum,p)=>sum+Number(p.amount||0),0),due=Math.max(0,total-paid);
 return {id:String(row.id),DEMO:Boolean(row.is_demo),'Número de orden':row.order_number,'Servicio':({SALON:'Salón',TAKEAWAY:'Para llevar',DELIVERY:'Delivery'})[row.service_type]||'Salón','Dirección':row.delivery_address||'','Estado de entrega':row.delivery_status||'NONE','Mesa':row.table_number?'MESA '+row.table_number:(row.service_type==='DELIVERY'?'Delivery':'Para llevar'),'Mesa / orden':(row.table_number?'Mesa '+row.table_number:'Servicio')+' / '+row.order_number,'Cliente':row.customer_name||'Cliente','Camarero':row.is_demo?'Carlos Pérez (DEMO)':(row.waiter_name||'Sin asignar'),'Recogida por':row.is_demo?'Carlos Pérez (DEMO)':(row.picked_up_by_name||''),'Platos':items.map(x=>Number(x.quantity)+' × '+x.product_name).join(' · '),'Modificaciones':row.kitchen_note||'Sin modificaciones','Hora':new Date(row.created_at).toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'}),'Estado':row.picked_up_at?'Recogida':(statusOut[row.status]||row.status),'Hora de recogida':row.picked_up_at?new Date(row.picked_up_at).toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'}):'','Total':due,'Total original':total,'Monto pagado':paid,'Monto':'RD$ '+due.toLocaleString('es-DO'),'Referencia':row.order_number,'Estado de pago':row.payment_status};
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','POST'].includes(req.method)){res.setHeader('Allow','GET, POST');return res.status(405).json({error:'Method not allowed'});}
 const db=pool();
 try{
  const user=await getUser(req,db);if(!user)return res.status(401).json({error:'Session expired.'});
  const role=user.role;
  if(req.method==='GET'){
   const staffRoles=['Administrador','Gerencia','Recursos Humanos','HOST / Anfitrión','Camarero','Cocina','Caja','Almacén','Contabilidad','Limpieza','Delivery'];
   if(!staffRoles.includes(role))return res.status(403).json({error:'No tienes permiso para consultar pedidos.'});
   const expoView=new URL(req.url,'http://localhost').searchParams.get('view')==='expo';
   const filters=[];const params=[];
   if(!expoView&&role==='Camarero'){filters.push('o.created_by=$1');params.push(user.id);}
   if(!expoView&&role==='Delivery')filters.push("o.service_type='DELIVERY'");
   const ownership=filters.length?'WHERE '+filters.join(' AND '):'';
   const q=await db.query(`
    SELECT o.*,u.display_name AS waiter_name,
     COALESCE(json_agg(json_build_object('product_name',i.product_name,'quantity',i.quantity,'unit_price',i.unit_price,'line_total',i.line_total)) FILTER(WHERE i.id IS NOT NULL),'[]'::json) AS items,
     COALESCE((SELECT json_agg(json_build_object('id',p.id,'amount',p.amount,'payment_method',p.payment_method,'reference',p.reference,'created_at',p.created_at,'is_demo',p.is_demo) ORDER BY p.created_at DESC) FROM sales_payments p WHERE p.sales_order_id=o.id),'[]'::json) AS payments,
     pu.display_name AS picked_up_by_name
    FROM sales_orders o LEFT JOIN sales_order_items i ON i.sales_order_id=o.id LEFT JOIN app_users u ON u.id=o.created_by LEFT JOIN app_users pu ON pu.id=o.picked_up_by
    ${ownership} GROUP BY o.id,u.display_name,pu.display_name ORDER BY o.created_at DESC LIMIT 500
   `,params);
   const orders=q.rows.map(row=>({...orderView(row),'Asignado a mí':String(row.created_by||'')===String(user.id)}));
   const payments=q.rows.flatMap(row=>(row.payments||[]).map(p=>({id:String(p.id),DEMO:Boolean(p.is_demo||row.is_demo),Referencia:p.reference||row.order_number,Cliente:row.customer_name||'Cliente',Monto:'RD$ '+Number(p.amount).toLocaleString('es-DO'),'Método de pago':({CASH:'Efectivo',CARD:'Tarjeta',TRANSFER:'Transferencia',DEPOSIT:'Depósito'})[p.payment_method]||p.payment_method,created_at:p.created_at})));
   return res.status(200).json({orders,accounts:orders.filter(o=>!['PAID','VOID'].includes(o['Estado de pago'])),payments});
  }
  const action=String(req.body?.action||'');
  if(action==='create'){
   if(!['Administrador','Gerencia','Camarero'].includes(role))return res.status(403).json({error:'No puedes crear pedidos.'});
   const items=Array.isArray(req.body?.items)?req.body.items:[];
   if(!items.length||items.length>60)return res.status(400).json({error:'Agrega al menos un producto.'});
   let total=0;
   const normalized=[];
   for(const item of items){
    const name=String(item.product_name||'').trim(),quantity=Number(item.quantity),price=Number(item.unit_price);
    if(!name||name.length>160||!Number.isFinite(quantity)||quantity<=0||quantity>999||!Number.isFinite(price)||price<0||price>1000000)return res.status(400).json({error:'Hay un artículo con cantidad o precio inválido.'});
    const line=Number((quantity*price).toFixed(2));total+=line;normalized.push({name,quantity,price,line,productId:String(item.menu_product_id||'').slice(0,100)});
   }
   const serviceType=['SALON','TAKEAWAY','DELIVERY'].includes(String(req.body?.service_type||''))?String(req.body.service_type):'SALON';
   const deliveryAddress=String(req.body?.delivery_address||'').trim();
   if(serviceType==='DELIVERY'&&!deliveryAddress)return res.status(400).json({error:'La dirección de entrega es obligatoria.'});
   const orderNo='AG-'+Date.now().toString().slice(-8);
   await db.query('BEGIN');
   try{
    const order=await db.query("INSERT INTO sales_orders(order_number,table_number,customer_name,kitchen_note,status,payment_status,subtotal,total,created_by,service_type,delivery_address,delivery_status) VALUES($1,$2,$3,$4,'PENDING','UNPAID',$5,$5,$6,$7,$8,$9) RETURNING *",[orderNo,serviceType==='SALON'?String(req.body?.table_number||'').slice(0,40)||null:null,String(req.body?.customer_name||'').slice(0,120)||null,String(req.body?.kitchen_note||'').slice(0,1000)||null,total,user.id,serviceType,serviceType==='DELIVERY'?deliveryAddress.slice(0,500):null,serviceType==='DELIVERY'?'PENDING':'NONE']);
    for(const item of normalized)await db.query('INSERT INTO sales_order_items(sales_order_id,product_name,quantity,unit_price,line_total,menu_product_id) VALUES($1,$2,$3,$4,$5,$6)',[order.rows[0].id,item.name,item.quantity,item.price,item.line,item.productId||null]);
    await db.query('COMMIT');
    return res.status(201).json({ok:true,order:order.rows[0],order_number:orderNo});
   }catch(error){await db.query('ROLLBACK');throw error;}
  }
  if(action==='update-status'){
   if(!['Administrador','Gerencia','Cocina'].includes(role))return res.status(403).json({error:'No puedes cambiar el estado de cocina.'});
   const id=Number(req.body?.id),status=statusIn[String(req.body?.status||'')];
   if(!Number.isSafeInteger(id)||id<=0||!status)return res.status(400).json({error:'Pedido o estado inválido.'});
   const q=await db.query('UPDATE sales_orders SET status=$1,updated_at=NOW() WHERE id=$2 RETURNING id,order_number,status',[status,id]);
   if(!q.rowCount)return res.status(404).json({error:'Pedido no encontrado.'});
   return res.status(200).json({ok:true});
  }
  if(action==='confirm-pickup'){
   if(!['Administrador','Gerencia','Camarero'].includes(role))return res.status(403).json({error:'Solo el camarero asignado, gerencia o administración puede confirmar la recogida.'});
   const id=Number(req.body?.id);
   if(!Number.isSafeInteger(id)||id<=0)return res.status(400).json({error:'Pedido inválido.'});
   const q=await db.query("UPDATE sales_orders SET picked_up_at=NOW(),picked_up_by=$2,updated_at=NOW() WHERE id=$1 AND status='READY' AND picked_up_at IS NULL AND service_type IN ('SALON','TAKEAWAY') RETURNING id,order_number",[id,user.id]);
   if(!q.rowCount)return res.status(409).json({error:'La orden ya no está lista para recoger o ya fue recogida.'});
   await db.query('UPDATE app_notifications SET read_at=NOW() WHERE order_id=$1 AND read_at IS NULL',[id]);
   return res.status(200).json({ok:true,order_number:q.rows[0].order_number});
  }
  if(action==='update-delivery'){
   if(!['Administrador','Gerencia','Delivery'].includes(role))return res.status(403).json({error:'No puedes actualizar la entrega.'});
   const id=Number(req.body?.id),status=String(req.body?.status||'');
   if(!Number.isSafeInteger(id)||id<=0||!['IN_ROUTE','DELIVERED'].includes(status))return res.status(400).json({error:'Estado de entrega inválido.'});
   const q=await db.query("UPDATE sales_orders SET delivery_status=$1,updated_at=NOW() WHERE id=$2 AND service_type='DELIVERY' RETURNING id",[status,id]);
   if(!q.rowCount)return res.status(404).json({error:'Orden de delivery no encontrada.'});
   if(status==='DELIVERED')await db.query("UPDATE sales_orders SET status='DELIVERED',updated_at=NOW() WHERE id=$1",[id]);
   return res.status(200).json({ok:true});
  }
  if(action==='pay'){
   if(!['Administrador','Gerencia','Caja'].includes(role))return res.status(403).json({error:'No puedes registrar cobros.'});
   const id=Number(req.body?.id),amount=Number(req.body?.amount),method=methodIn[String(req.body?.payment_method||'')];
   if(!Number.isSafeInteger(id)||id<=0||!Number.isFinite(amount)||amount<=0||!method)return res.status(400).json({error:'Revisa monto y método de pago.'});
   await db.query('BEGIN');
   try{
    const order=await db.query('SELECT id,total,payment_status,is_demo FROM sales_orders WHERE id=$1 FOR UPDATE',[id]);
    if(!order.rowCount||order.rows[0].payment_status==='VOID')throw new Error('La cuenta no está disponible para cobro.');
    if(order.rows[0].is_demo)throw new Error('Esta cuenta es de demostración; no se permiten cobros reales.');
    const paid=await db.query('SELECT COALESCE(SUM(amount),0)::numeric AS amount FROM sales_payments WHERE sales_order_id=$1',[id]);
    const due=Number(order.rows[0].total)-Number(paid.rows[0].amount);
    if(amount>due+0.009)throw new Error('El monto supera el balance pendiente.');
    const reference='REC-'+Date.now().toString().slice(-8);
    await db.query('INSERT INTO sales_payments(sales_order_id,amount,payment_method,reference,recorded_by) VALUES($1,$2,$3,$4,$5)',[id,amount,method,reference,user.username]);
    const newPaid=Number(paid.rows[0].amount)+amount;
    await db.query('UPDATE sales_orders SET payment_status=$1,updated_at=NOW() WHERE id=$2',[newPaid>=Number(order.rows[0].total)-0.009?'PAID':'PARTIAL',id]);
    await db.query('COMMIT');
    return res.status(200).json({ok:true,reference});
   }catch(error){await db.query('ROLLBACK');return res.status(400).json({error:error.message||'No se pudo registrar el cobro.'});}
  }
  return res.status(400).json({error:'Acción no válida.'});
 }catch(error){console.error('Asia Gourmet orders error:',error?.message||'unknown');return res.status(503).json({error:'No se pudo completar la operación del pedido.'});}
}
