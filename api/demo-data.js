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
const demoRecords={
 'Mesas':Array.from({length:20},(_,index)=>{const id=index+1,occupied=[4,8,12].includes(id),cleaning=id===5;const seats=({1:2,2:2,3:4,4:4,5:6,6:2,7:4,8:4,9:2,10:6,11:4,12:8,13:2,14:4,15:4,16:6,17:2,18:4,19:6,20:8})[id];return {id,seats,status:cleaning?'Pendiente de limpieza':occupied?'Ocupada':'Disponible',guests:occupied?({4:2,8:3,12:5})[id]:0,server:occupied?'camarero01':'',DEMO:true};}),
 'Personal':[
  {id:'DEMO-STAFF-001',Nombre:'Carlos Pérez',Puesto:'Camarero',Teléfono:'809-555-0101',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-002',Nombre:'María Santos',Puesto:'Camarera',Teléfono:'809-555-0102',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-003',Nombre:'Luis Fernández',Puesto:'Cocina',Teléfono:'809-555-0103',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-004',Nombre:'Ana Rodríguez',Puesto:'Caja',Teléfono:'809-555-0104',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-005',Nombre:'Pedro Castillo',Puesto:'Gerencia',Teléfono:'809-555-0105',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-006',Nombre:'Sofía Díaz',Puesto:'HOST / Anfitrión',Teléfono:'809-555-0106',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-007',Nombre:'Miguel Torres',Puesto:'Almacén',Teléfono:'809-555-0107',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-008',Nombre:'Laura Méndez',Puesto:'Contabilidad',Teléfono:'809-555-0108',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-009',Nombre:'José Ramírez',Puesto:'Delivery',Teléfono:'809-555-0109',Estado:'Activo',DEMO:true},
  {id:'DEMO-STAFF-010',Nombre:'Elena Cruz',Puesto:'Limpieza',Teléfono:'809-555-0110',Estado:'Activo',DEMO:true}
 ],
 'Turnos':[
  {id:'DEMO-SHIFT-001',Colaborador:'Carlos Pérez · Camarero',Fecha:new Date().toISOString().slice(0,10),Horario:'10:00 a. m. – 6:00 p. m.',Estado:'Programado',DEMO:true},
  {id:'DEMO-SHIFT-002',Colaborador:'Luis Fernández · Cocina',Fecha:new Date().toISOString().slice(0,10),Horario:'12:00 p. m. – 8:00 p. m.',Estado:'Programado',DEMO:true}
 ],
 'Asistencia':[
  {id:'DEMO-ATT-001',Colaborador:'Carlos Pérez · Camarero',Fecha:new Date().toISOString().slice(0,10),Hora:'09:55 a. m.',Estado:'Presente',DEMO:true},
  {id:'DEMO-ATT-002',Colaborador:'Luis Fernández · Cocina',Fecha:new Date().toISOString().slice(0,10),Hora:'11:57 a. m.',Estado:'Presente',DEMO:true}
 ],
 'Reservaciones':[
  {id:'DEMO-RES-001','Nombre del cliente':'Familia García · DEMO',Teléfono:'809-555-0201','Fecha y hora':new Date(Date.now()+86400000).toISOString().slice(0,16),Personas:'4',Estado:'Confirmado',DEMO:true}
 ],
 'Lista de espera':[
  {id:'DEMO-WAIT-001',Nombre:'Cliente de demostración',Teléfono:'809-555-0202',Personas:'3','Hora de llegada':'12:35 p. m.',Estado:'Pendiente',DEMO:true}
 ],
 'Pedidos':[
  {id:'DEMO-SALE-001',Cliente:'Cliente de demostración',Teléfono:'809-555-0203','Detalle del pedido':'2 × Ramen miso · 1 × Té frío de jazmín',Estado:'DEMO · Registrado',DEMO:true},
  {id:'DEMO-SALE-002',Cliente:'Cliente de demostración','Teléfono':'809-555-0204','Detalle del pedido':'1 × Combo Asia para compartir',Estado:'DEMO · Pagado',DEMO:true}
 ],
 'Ingresos':[
  {id:'DEMO-IN-001',Concepto:'Venta de almuerzo · EJEMPLO DEMO',Fecha:new Date().toISOString().slice(0,10),Monto:'RD$ 1,250.00',Referencia:'DEMO-ING-001',DEMO:true}
 ],
 'Gastos':[
  {id:'DEMO-EXP-001',Concepto:'Compra de vegetales · EJEMPLO DEMO',Proveedor:'Proveedor de muestra',Monto:'RD$ 450.00',Fecha:new Date().toISOString().slice(0,10),DEMO:true}
 ],
 'Reportes fiscales':[
  {id:'DEMO-TAX-001','Tipo de reporte':'Resumen de ventas · DEMO',Periodo:new Date().toISOString().slice(0,7),Fecha:new Date().toISOString().slice(0,10),Observación:'Ejemplo ilustrativo; no es un comprobante fiscal.',DEMO:true}
 ],
 'Repartidores':[
  {id:'DEMO-DRIVER-001',Nombre:'José Ramírez · DEMO',Teléfono:'809-555-0109',Zona:'Distrito Nacional',Estado:'Disponible',DEMO:true}
 ],
 'Cierre de caja':[
  {id:'DEMO-CLOSE-001',Responsable:'Ana Rodríguez · DEMO',Fecha:new Date().toISOString(), 'Efectivo esperado':1250,'Efectivo contado':1250,Diferencia:0,'Total cobrado':2350,'Cantidad de cobros':3,Observación:'Cierre de ejemplo DEMO; no altera los totales reales.',DEMO:true}
 ],
 'Órdenes de entrega':[
  {id:'DEMO-DELIVERY-001','Número de orden':'AG-DEMO-DELIVERY','Cliente':'Cliente de demostración','Dirección':'Sector Gazcue · Dirección de muestra',Estado:'Pendiente',DEMO:true}
 ]
};
const demoOrders=[
 {number:'AG-DEMO-001',table:'08',customer:'Cliente DEMO · Mesa 08',note:'Ejemplo de orden nueva.',status:'PENDING',total:650,payment:'UNPAID',items:[['Ramen miso',2,250],['Té frío de jazmín',1,150]]},
 {number:'AG-DEMO-002',table:'12',customer:'Cliente DEMO · Mesa 12',note:'Ejemplo de preparación en curso.',status:'IN_PREPARATION',total:1395,payment:'PAID',paymentMethod:'TRANSFER',paymentAmount:1395,items:[['Combo Asia para compartir',1,1395]]},
 {number:'AG-DEMO-003',table:'04',customer:'Cliente DEMO · Mesa 04',note:'Ejemplo listo para que lo recoja el camarero.',status:'READY',total:875,payment:'PAID',paymentMethod:'CARD',paymentAmount:875,items:[['Pollo teriyaki',1,575],['Arroz jazmín',2,150]]},
 {number:'AG-DEMO-004',table:'05',customer:'Cliente DEMO · Mesa 05',note:'Ejemplo de recogida ya confirmada.',status:'READY',total:480,payment:'PAID',paymentMethod:'CASH',paymentAmount:480,picked:true,items:[['Roll tempura',1,480]]},
 {number:'AG-DEMO-005',table:null,customer:'Cliente DEMO · Delivery',note:'Ejemplo de pedido para entrega.',status:'PENDING',total:525,payment:'UNPAID',service:'DELIVERY',address:'Dirección de muestra · Gazcue',items:[['Pollo agridulce',1,525]]},
 {number:'AG-DEMO-006',table:'06',customer:'Cliente DEMO · Mesa 06',note:'Ejemplo de cuenta con abono parcial.',status:'READY',total:920,payment:'PARTIAL',paymentMethod:'DEPOSIT',paymentAmount:300,items:[['Tempura de vegetales',1,420],['Arroz especial',1,500]]}
];
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 const db=pool();
 try{
  const token=cookie(req);
  if(!token)return res.status(401).json({error:'Session expired.'});
  const auth=await db.query('SELECT u.id,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>NOW() AND u.is_active=TRUE',[hash(token)]);
  const actor=auth.rows[0];
  if(!actor)return res.status(401).json({error:'Session expired.'});
  if(actor.role!=='Administrador')return res.status(403).json({error:'Solo el administrador puede preparar los datos de demostración.'});
  await db.query('BEGIN');
  try{
   let recordCount=0;
   for(const [module,records] of Object.entries(demoRecords)){
    for(const record of records){
     const payload={...record,DEMO:true};
     const q=await db.query('INSERT INTO app_records(module,record_key,payload,created_by) VALUES($1,$2,$3::jsonb,$4) ON CONFLICT(module,record_key) DO NOTHING RETURNING record_key',[module,String(record.id),JSON.stringify(payload),actor.id]);
     recordCount+=q.rowCount;
    }
   }
   const waiter=await db.query("SELECT id FROM app_users WHERE username='camarero01' AND is_active=TRUE LIMIT 1");
   const waiterId=waiter.rows[0]?.id||actor.id;
   for(let index=0;index<demoOrders.length;index++){
    const sample=demoOrders[index],service=sample.service||'SALON';
    const found=await db.query('SELECT id FROM sales_orders WHERE order_number=$1',[sample.number]);
    let orderId=found.rows[0]?.id;
    if(!orderId){
     const created=await db.query(
      "INSERT INTO sales_orders(order_number,table_number,customer_name,kitchen_note,status,payment_status,subtotal,total,created_by,service_type,delivery_address,delivery_status,is_demo,picked_up_at,picked_up_by) VALUES($1,$2,$3,$4,$5,$6,$7,$7,$8,$9,$10,$11,TRUE,$12,$13) RETURNING id",
      [sample.number,sample.table,sample.customer,sample.note,sample.status,sample.payment,sample.total,waiterId,service,sample.address||null,service==='DELIVERY'?'PENDING':'NONE',sample.picked?new Date(Date.now()-60000):null,sample.picked?waiterId:null]
     );
     orderId=created.rows[0].id;
     for(const item of sample.items)await db.query('INSERT INTO sales_order_items(sales_order_id,product_name,quantity,unit_price,line_total) VALUES($1,$2,$3,$4,$5)',[orderId,item[0],item[1],item[2],Number((item[1]*item[2]).toFixed(2))]);
    }
    if(sample.paymentMethod&&sample.paymentAmount>0){
     const method=sample.paymentMethod;
     const reference='DEMO-PAY-'+sample.number;
     const existing=await db.query('SELECT id FROM sales_payments WHERE sales_order_id=$1 AND is_demo=TRUE ORDER BY id LIMIT 1',[orderId]);
     if(existing.rowCount){
      await db.query('UPDATE sales_payments SET amount=$1,payment_method=$2,reference=$3,recorded_by=$4 WHERE id=$5',[sample.paymentAmount,method,reference,'DEMO',existing.rows[0].id]);
     }else{
      await db.query('INSERT INTO sales_payments(sales_order_id,amount,payment_method,reference,recorded_by,is_demo) VALUES($1,$2,$3,$4,$5,TRUE)',[orderId,sample.paymentAmount,method,reference,'DEMO']);
     }
     await db.query('UPDATE sales_orders SET payment_status=$1,is_demo=TRUE WHERE id=$2',[sample.payment,orderId]);
    }
   }
   const demoInventory=[
    {name:'DEMO · Refresco en lata',category:'Bebidas',unit:'unidad',sku:'ASIA-DEMO-001',stock:2,minimum:5,moves:[['PURCHASE',2,45,'DEMO-STOCK-001','Entrada de ejemplo']]},
    {name:'DEMO · Arroz jazmín',category:'Secos',unit:'kg',sku:'ASIA-DEMO-002',stock:20,minimum:5,moves:[['PURCHASE',20,55,'DEMO-STOCK-002','Compra de ejemplo']]},
    {name:'DEMO · Pollo fresco',category:'Proteínas',unit:'kg',sku:'ASIA-DEMO-003',stock:3,minimum:5,moves:[['PURCHASE',10,180,'DEMO-STOCK-003','Compra de ejemplo'],['SALE',7,180,'DEMO-STOCK-004','Consumo de cocina de ejemplo']]},
    {name:'DEMO · Vegetales mixtos',category:'Vegetales',unit:'kg',sku:'ASIA-DEMO-004',stock:6,minimum:4,moves:[['PURCHASE',8,95,'DEMO-STOCK-005','Compra de ejemplo'],['LOSS',2,95,'DEMO-STOCK-006','Merma de ejemplo']]}
   ];
   for(const sample of demoInventory){
    const inserted=await db.query(
     'INSERT INTO inventory_items(name,category,unit,sku,current_stock,minimum_stock,track_inventory,active,notes,is_demo) VALUES($1,$2,$3,$4,$5,$6,TRUE,TRUE,$7,TRUE) ON CONFLICT(sku) DO NOTHING RETURNING id',
     [sample.name,sample.category,sample.unit,sample.sku,sample.stock,sample.minimum,'Producto de demostración; no corresponde a existencias reales.']
    );
    const existing=await db.query('SELECT id FROM inventory_items WHERE sku=$1 AND is_demo=TRUE LIMIT 1',[sample.sku]);
    const inventoryId=inserted.rows[0]?.id||existing.rows[0]?.id;
    if(inventoryId){
     for(const move of sample.moves){
      const [type,quantity,cost,reference,note]=move;
      const prior=await db.query('SELECT 1 FROM stock_movements WHERE inventory_item_id=$1 AND reference=$2 AND is_demo=TRUE LIMIT 1',[inventoryId,reference]);
      if(!prior.rowCount)await db.query(
       'INSERT INTO stock_movements(inventory_item_id,movement_type,quantity,unit_cost,reference,notes,recorded_by,is_demo) VALUES($1,$2,$3,$4,$5,$6,$7,TRUE)',
       [inventoryId,type,quantity,cost,reference,note+' DEMO; no modifica existencias reales.','DEMO']
      );
     }
    }
   }
   await db.query('COMMIT');
   return res.status(200).json({ok:true,message:'Datos de demostración listos. Los ejemplos están identificados como DEMO y excluidos de los totales financieros reales.',records:recordCount,employees:demoRecords.Personal.length,sales:demoOrders.length,inventoryItems:item.rowCount});
  }catch(error){await db.query('ROLLBACK');throw error;}
 }catch(error){
  console.error('Asia Gourmet demo data error:',error?.message||'unknown');
  return res.status(503).json({error:'No se pudieron preparar los datos de demostración.'});
 }
}
