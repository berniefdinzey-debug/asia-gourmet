import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers:cors});
async function sha256(v:string){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("");}
const clean=(v:unknown,n=250)=>String(v??"").trim().slice(0,n);
function minutes(v:string){const [h,m]=v.split(":").map(Number);return h*60+m;}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply(405,{error:"Método no permitido."});
 const url=Deno.env.get("SUPABASE_URL")!, keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}"), key=keys.default;
 if(!url||!key)return reply(500,{error:"Servicio no configurado."});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 let body:any;try{body=await req.json();}catch{return reply(400,{error:"Solicitud inválida."});}
 const action=clean(body.action,80);

 // Public booking request. It never confirms or assigns an occupied table automatically.
 if(action==="create_public_reservation"){
  const name=clean(body.customer_name,120),phone=clean(body.customer_phone,24).replace(/[^0-9+]/g,""),digits=phone.replace(/\D/g,"");
  const party=Number(body.party_size),date=clean(body.reservation_date,10),start=clean(body.start_time,5),table=clean(body.table_number,2),eventType=clean(body.event_type,40)||"Mesa";
  const requests=clean(body.special_requests,600),email=clean(body.customer_email,160);
  if(name.length<2||digits.length<7||digits.length>15)return reply(400,{error:"Indica nombre y un teléfono válido."});
  if(!Number.isInteger(party)||party<1||party>40)return reply(400,{error:"Cantidad de personas no válida."});
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(start)||!/^([1-9]|1[0-7])$/.test(table))return reply(400,{error:"Fecha, hora o mesa no válida."});
  if(!["Mesa","Cumpleaños","Reunión","Evento privado","Otro"].includes(eventType))return reply(400,{error:"Tipo de reservación no válido."});
  const startM=minutes(start),endM=startM+120;
  if(startM<600||startM>1320)return reply(400,{error:"Las reservaciones deben estar entre 10:00 a. m. y 10:00 p. m."});
  const {data:tableRow}=await db.from("restaurant_tables").select("table_number,seats,status").eq("table_number",table).maybeSingle();
  if(!tableRow)return reply(404,{error:"La mesa seleccionada no existe."});
  if(party>Number(tableRow.seats))return reply(400,{error:"La cantidad de personas supera la capacidad de esa mesa."});
  const {data:existing}=await db.from("restaurant_reservations").select("id,start_time,end_time,status").eq("reservation_date",date).eq("table_number",table).in("status",["PENDING","CONFIRMED","SEATED"]);
  const conflict=(existing||[]).some((r:any)=>{const rs=minutes(String(r.start_time).slice(0,5)),re=r.end_time?minutes(String(r.end_time).slice(0,5)):rs+120;return startM<re&&endM>rs;});
  if(conflict)return reply(409,{error:"Esa mesa ya tiene una reservación en ese horario. Selecciona otra mesa u hora."});
  const code="AGR-"+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
  const {data,error}=await db.from("restaurant_reservations").insert({reservation_code:code,customer_name:name,customer_phone:phone,customer_email:email||null,party_size:party,reservation_date:date,start_time:start,end_time:String(Math.floor(endM/60)).padStart(2,"0")+":"+String(endM%60).padStart(2,"0"),table_number:table,event_type:eventType,special_requests:requests||null,status:"PENDING",source:"PUBLIC",is_demo:false}).select("reservation_code,customer_name,party_size,reservation_date,start_time,table_number,status").single();
  if(error||!data)return reply(500,{error:"No se pudo registrar la solicitud. Intenta nuevamente."});
  return reply(201,{reservation:data,message:"Solicitud recibida. La reservación queda pendiente de confirmación del restaurante."});
 }

 const raw=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
 if(!raw)return reply(401,{error:"Sesión requerida."});
 const hash=await sha256(raw);
 const {data:session}=await db.from("app_sessions").select("user_id").eq("token_hash",hash).gt("expires_at",new Date().toISOString()).maybeSingle();
 if(!session)return reply(401,{error:"Sesión vencida o inválida."});
 const {data:actor}=await db.from("app_users").select("id,username,display_name,role,is_active").eq("id",session.user_id).single();
 if(!actor?.is_active)return reply(403,{error:"Usuario inactivo."});
 const role=actor.role,manager=["Administrador","Gerencia"].includes(role),accounting=["Administrador","Gerencia","Contabilidad"].includes(role);
 const audit=async(actionName:string,module:string,recordId:string|null,details:Record<string,unknown>={})=>{await db.from("restaurant_audit_log").insert({actor_user_id:actor.id,actor_name:actor.display_name||actor.username,actor_role:role,action:actionName,module,record_id:recordId,details});};

 if(action==="list_delivery_orders"){
  if(!manager&&!["Delivery","Caja"].includes(role))return reply(403,{error:"No tienes permiso para consultar entregas."});
  const {data:orders,error}=await db.from("sales_orders").select("id,order_number,customer_name,customer_phone,delivery_address,delivery_status,takeaway_status,payment_status,total,created_at").eq("service_type","DELIVERY").eq("is_demo",false).neq("delivery_status","DELIVERED").order("created_at",{ascending:true}).limit(150);
  if(error)return reply(500,{error:"No se pudieron cargar las entregas."});
  const ids=(orders||[]).map((x:any)=>x.id);
  const {data:items}=ids.length?await db.from("sales_order_items").select("sales_order_id,product_name,quantity").in("sales_order_id",ids):{data:[]};
  return reply(200,{orders:(orders||[]).map((o:any)=>({...o,items:(items||[]).filter((i:any)=>i.sales_order_id===o.id)}))});
 }
 if(action==="mark_delivery_delivered"){
  if(!manager&&!["Delivery"].includes(role))return reply(403,{error:"Solo Reparto, Administración o Gerencia pueden confirmar una entrega."});
  const id=Number(body.order_id);if(!Number.isInteger(id))return reply(400,{error:"Pedido inválido."});
  const now=new Date().toISOString();
  const {data,error}=await db.from("sales_orders").update({delivery_status:"DELIVERED",takeaway_status:"PICKED_UP",status:"DELIVERED",picked_up_at:now,picked_up_by:actor.id}).eq("id",id).eq("service_type","DELIVERY").eq("payment_status","PAID").eq("takeaway_status","READY_FOR_PICKUP").select("id,order_number").single();
  if(error||!data)return reply(409,{error:"La entrega debe estar pagada y lista antes de confirmarse."});
  await db.from("sales_order_events").insert({sales_order_id:id,event_type:"DELIVERY_CONFIRMED",actor_user_id:actor.id});
  await audit("DELIVERY_CONFIRMED","Órdenes de entrega",String(id),{order_number:data.order_number});
  return reply(200,{success:true,order:data});
 }
 if(action==="list_reservations"){
  if(!manager&&!["HOST / Anfitrión","Caja"].includes(role))return reply(403,{error:"No tienes permiso para consultar reservaciones."});
  const from=clean(body.from,10),to=clean(body.to,10);
  let q=db.from("restaurant_reservations").select("*").eq("is_demo",false).order("reservation_date",{ascending:true}).order("start_time",{ascending:true}).limit(250);
  if(from)q=q.gte("reservation_date",from);if(to)q=q.lte("reservation_date",to);
  const {data,error}=await q;if(error)return reply(500,{error:"No se pudieron cargar las reservaciones."});
  return reply(200,{reservations:data||[]});
 }
 if(action==="update_reservation"){
  if(!manager&&!["HOST / Anfitrión","Caja"].includes(role))return reply(403,{error:"No tienes permiso para actualizar reservaciones."});
  const id=Number(body.id),status=clean(body.status,20);
  if(!Number.isInteger(id)||!["PENDING","CONFIRMED","SEATED","COMPLETED","CANCELLED","NO_SHOW"].includes(status))return reply(400,{error:"Cambio de reservación inválido."});
  const update:any={status,updated_at:new Date().toISOString()};
  if(body.deposit_required!==undefined){const value=Number(body.deposit_required);if(!Number.isFinite(value)||value<0)return reply(400,{error:"El anticipo requerido no es válido."});update.deposit_required=value;}
  if(body.deposit_paid!==undefined){const value=Number(body.deposit_paid);if(!Number.isFinite(value)||value<0)return reply(400,{error:"El anticipo recibido no es válido."});update.deposit_paid=value;}
  const {data,error}=await db.from("restaurant_reservations").update(update).eq("id",id).select("*").single();
  if(error||!data)return reply(500,{error:"No se pudo actualizar la reservación."});
  await audit("RESERVATION_STATUS_CHANGED","Reservaciones",String(id),{status,reservation_code:data.reservation_code});
  return reply(200,{reservation:data});
 }
 if(action==="list_invoices"){
  if(!accounting)return reply(403,{error:"Solo Administración, Gerencia o Contabilidad pueden consultar facturación."});
  const {data,error}=await db.from("electronic_invoices").select("*").order("created_at",{ascending:false}).limit(200);
  if(error)return reply(500,{error:"No se pudo consultar la facturación."});
  return reply(200,{invoices:data||[]});
 }
 if(action==="create_invoice_draft"){
  if(!accounting)return reply(403,{error:"No tienes permiso para preparar comprobantes."});
  const orderId=Number(body.sales_order_id),type=clean(body.invoice_type,2),customer=clean(body.customer_name,160),rnc=clean(body.customer_rnc,20),email=clean(body.customer_email,160);
  if(!Number.isInteger(orderId)||!["31","32"].includes(type))return reply(400,{error:"Orden o tipo de comprobante inválido."});
  const {data:order}=await db.from("sales_orders").select("id,order_number,payment_status,subtotal,tax_amount,total,customer_name,is_demo").eq("id",orderId).eq("is_demo",false).maybeSingle();
  if(!order)return reply(404,{error:"No encontramos la orden real."});
  if(order.payment_status!=="PAID")return reply(409,{error:"Solo se puede preparar la factura de una orden cobrada."});
  const {data,error}=await db.from("electronic_invoices").insert({sales_order_id:orderId,invoice_type:type,status:"DRAFT",customer_name:customer||order.customer_name,customer_rnc:rnc||null,customer_email:email||null,subtotal:order.subtotal,itbis_amount:order.tax_amount,total:order.total,created_by:actor.id,provider_name:null,response_payload:{note:"Borrador interno. No es un e-CF emitido ni enviado a DGII."}}).select("*").single();
  if(error||!data)return reply(500,{error:"No se pudo crear el borrador fiscal."});
  await audit("ELECTRONIC_INVOICE_DRAFT_CREATED","Facturación electrónica",String(data.id),{sales_order_id:orderId,invoice_type:type});
  return reply(201,{invoice:data});
 }
 if(action==="list_reconciliation"){
  if(!accounting&&!["Caja"].includes(role))return reply(403,{error:"No tienes permiso para consultar conciliación."});
  const {data:payments,error}=await db.from("sales_payments").select("id,sales_order_id,amount,payment_method,reference,recorded_by,created_at,reconciled,bank_reference").eq("is_demo",false).in("payment_method",["TRANSFER","CARD","DEPOSIT"]).order("created_at",{ascending:false}).limit(300);
  if(error)return reply(500,{error:"No se pudieron cargar los pagos para conciliar."});
  const ids=[...new Set((payments||[]).map((p:any)=>p.sales_order_id))];
  const {data:orders}=ids.length?await db.from("sales_orders").select("id,order_number,customer_name").in("id",ids):{data:[]};
  return reply(200,{payments:(payments||[]).map((p:any)=>({...p,order:(orders||[]).find((o:any)=>o.id===p.sales_order_id)||null}))});
 }
 if(action==="reconcile_payment"){
  if(!accounting&&!["Caja"].includes(role))return reply(403,{error:"No tienes permiso para conciliar pagos."});
  const id=Number(body.id),bankReference=clean(body.bank_reference,100);
  if(!Number.isInteger(id))return reply(400,{error:"Pago inválido."});
  const {data,error}=await db.from("sales_payments").update({reconciled:true,reconciled_at:new Date().toISOString(),reconciled_by:actor.id,bank_reference:bankReference||null}).eq("id",id).eq("is_demo",false).select("*").single();
  if(error||!data)return reply(500,{error:"No se pudo conciliar el pago."});
  await audit("PAYMENT_RECONCILED","Conciliación bancaria",String(id),{bank_reference:bankReference,payment_method:data.payment_method,amount:data.amount});
  return reply(200,{payment:data});
 }
 if(action==="list_refunds"){
  if(!accounting&&!["Caja"].includes(role))return reply(403,{error:"No tienes permiso para consultar devoluciones."});
  const {data,error}=await db.from("sales_refunds").select("*").order("created_at",{ascending:false}).limit(250);
  if(error)return reply(500,{error:"No se pudieron consultar las devoluciones."});
  return reply(200,{refunds:data||[]});
 }
 if(action==="create_refund"){
  if(!accounting&&!["Caja"].includes(role))return reply(403,{error:"No tienes permiso para registrar devoluciones."});
  const orderId=Number(body.sales_order_id),amount=Number(body.amount),reason=clean(body.reason,400),method=clean(body.refund_method,20);
  if(!Number.isInteger(orderId)||!Number.isFinite(amount)||amount<=0||reason.length<3||!["CASH","TRANSFER","CARD","OTHER"].includes(method))return reply(400,{error:"Completa los datos de la devolución."});
  const {data:order}=await db.from("sales_orders").select("id,total,payment_status,is_demo").eq("id",orderId).eq("is_demo",false).maybeSingle();
  if(!order||order.payment_status!=="PAID")return reply(409,{error:"Solo se puede registrar devolución de una orden real ya cobrada."});
  const {data:existing}=await db.from("sales_refunds").select("amount").eq("sales_order_id",orderId).eq("status","CONFIRMED");
  const already=(existing||[]).reduce((n:any,x:any)=>n+Number(x.amount||0),0);
  if(amount>Number(order.total)-already+0.001)return reply(409,{error:"La devolución supera el saldo disponible de esa orden."});
  const {data,error}=await db.from("sales_refunds").insert({sales_order_id:orderId,amount,reason,refund_method:method,created_by:actor.id,status:"REQUESTED"}).select("*").single();
  if(error||!data)return reply(500,{error:"No se pudo registrar la solicitud de devolución."});
  await audit("REFUND_REQUESTED","Devoluciones",String(data.id),{sales_order_id:orderId,amount,reason,refund_method:method});
  return reply(201,{refund:data});
 }
 if(action==="update_refund"){
  if(!manager)return reply(403,{error:"Solo Administración o Gerencia puede confirmar o rechazar devoluciones."});
  const id=Number(body.id),status=clean(body.status,20);
  if(!Number.isInteger(id)||!["CONFIRMED","REJECTED"].includes(status))return reply(400,{error:"Estado de devolución inválido."});
  const {data,error}=await db.from("sales_refunds").update({status,confirmed_by:actor.id,confirmed_at:new Date().toISOString()}).eq("id",id).eq("status","REQUESTED").select("*").single();
  if(error||!data)return reply(409,{error:"No se pudo actualizar la devolución."});
  await audit(status==="CONFIRMED"?"REFUND_CONFIRMED":"REFUND_REJECTED","Devoluciones",String(id),{sales_order_id:data.sales_order_id,amount:data.amount});
  return reply(200,{refund:data});
 }
 if(action==="list_accounting"){
  if(!accounting)return reply(403,{error:"No tienes permiso para consultar contabilidad."});
  const from=clean(body.from,10),to=clean(body.to,10);
  let q=db.from("accounting_entries").select("*").eq("is_demo",false).order("entry_date",{ascending:false}).limit(500);
  if(from)q=q.gte("entry_date",from);if(to)q=q.lte("entry_date",to);
  const {data,error}=await q;if(error)return reply(500,{error:"No se pudieron cargar los movimientos contables."});
  return reply(200,{entries:data||[]});
 }
 if(action==="save_accounting_entry"){
  if(!accounting)return reply(403,{error:"No tienes permiso para registrar movimientos contables."});
  const type=clean(body.entry_type,20),category=clean(body.category,80),description=clean(body.description,240),amount=Number(body.amount),date=clean(body.entry_date,10),method=clean(body.payment_method,30),reference=clean(body.reference,100);
  if(!["INCOME","EXPENSE","TRANSFER","ADJUSTMENT"].includes(type)||!category||!description||!Number.isFinite(amount)||amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(date))return reply(400,{error:"Completa los datos contables correctamente."});
  const {data,error}=await db.from("accounting_entries").insert({entry_type:type,category,description,amount,entry_date:date,payment_method:method||null,reference:reference||null,created_by:actor.id,is_demo:false}).select("*").single();
  if(error||!data)return reply(500,{error:"No se pudo registrar el movimiento contable."});
  await audit("ACCOUNTING_ENTRY_CREATED","Contabilidad",String(data.id),{entry_type:type,amount,category});
  return reply(201,{entry:data});
 }
 if(action==="reconcile_accounting_entry"){
  if(!accounting)return reply(403,{error:"No tienes permiso para conciliar movimientos."});
  const id=Number(body.id);if(!Number.isInteger(id))return reply(400,{error:"Movimiento inválido."});
  const {data,error}=await db.from("accounting_entries").update({reconciled:true,reconciled_at:new Date().toISOString(),reconciled_by:actor.id}).eq("id",id).eq("is_demo",false).select("*").single();
  if(error||!data)return reply(500,{error:"No se pudo conciliar el movimiento."});
  await audit("ACCOUNTING_ENTRY_RECONCILED","Contabilidad",String(id),{reference:data.reference});
  return reply(200,{entry:data});
 }
 if(action==="list_audit_log"){
  if(!manager)return reply(403,{error:"Solo Administración y Gerencia pueden consultar la auditoría."});
  const {data,error}=await db.from("restaurant_audit_log").select("*").order("created_at",{ascending:false}).limit(300);
  if(error)return reply(500,{error:"No se pudo consultar la auditoría."});
  return reply(200,{events:data||[]});
 }
 if(action==="get_business_plus_settings"){
  if(!manager)return reply(403,{error:"Solo Administración y Gerencia pueden consultar la configuración fiscal."});
  const {data,error}=await db.from("app_records").select("payload").eq("module","Electronic invoicing settings").eq("record_key","main").maybeSingle();
  if(error)return reply(500,{error:"No se pudo consultar la configuración."});
  return reply(200,{settings:data?.payload||{provider_name:"",rnc:"",legal_name:"",environment:"CERTIFICATION",itbis_rate:0.18,legal_tip_rate:0.10}});
 }
 if(action==="save_business_plus_settings"){
  if(!manager)return reply(403,{error:"Solo Administración y Gerencia pueden modificar la configuración fiscal."});
  const payload={provider_name:clean(body.provider_name,140),provider_rnc:clean(body.provider_rnc,20),provider_contact:clean(body.provider_contact,140),provider_email:clean(body.provider_email,180),provider_phone:clean(body.provider_phone,40),provider_portal_url:clean(body.provider_portal_url,500),api_endpoint:clean(body.api_endpoint,500),rnc:clean(body.rnc,20),legal_name:clean(body.legal_name,180),environment:["CERTIFICATION","PRODUCTION"].includes(body.environment)?body.environment:"CERTIFICATION",itbis_rate:Math.max(0,Math.min(1,Number(body.itbis_rate)||0)),legal_tip_rate:Math.max(0,Math.min(1,Number(body.legal_tip_rate)||0))};
  const {error}=await db.from("app_records").upsert({module:"Electronic invoicing settings",record_key:"main",payload,updated_at:new Date().toISOString()},{onConflict:"module,record_key"});
  if(error)return reply(500,{error:"No se pudo guardar la configuración fiscal."});
  await audit("FISCAL_SETTINGS_UPDATED","Facturación electrónica","main",{provider_name:payload.provider_name,environment:payload.environment});
  return reply(200,{settings:payload});
 }
 return reply(400,{error:"Operación no reconocida."});
});
