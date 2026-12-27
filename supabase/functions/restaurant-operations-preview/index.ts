import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: cors });
async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Método no permitido." });
  const url = Deno.env.get("SUPABASE_URL")!;
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const serviceKey = secretKeys.default;
  if (!url || !serviceKey) return reply(500, { error: "Servicio no configurado." });
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: Record<string, any>;
  try { body = await req.json(); } catch { return reply(400, { error: "Solicitud inválida." }); }

  if (body.action === "public_lobby_media") {
    const { data, error } = await db.from("app_records").select("payload").eq("module", "Lobby media").eq("record_key", "main").maybeSingle();
    if (error) return reply(500, { error: "No se pudieron consultar las imágenes del lobby." });
    return reply(200, { media: data?.payload || null });
  }

  if (body.action === "public_bank_accounts") {
    const { data, error } = await db.from("app_records").select("record_key,payload").eq("module", "Cuentas bancarias").order("created_at", { ascending: true });
    if (error) return reply(500, { error: "No se pudieron consultar las cuentas bancarias." });
    const accounts = (data || []).map((row: any) => ({ id: row.record_key, ...row.payload })).filter((a: any) => a.active === true).map((a: any) => ({ id: a.id, bank: a.bank, holder: a.holder, account: a.account, type: a.type, currency: a.currency }));
    return reply(200, { accounts });
  }

  if (body.action === "public_reservation_tables") {
    const { data, error } = await db.from("restaurant_tables").select("table_number,seats,status").order("table_number", { ascending: true });
    if (error) return reply(500, { error: "No se pudieron consultar las mesas." });
    return reply(200, { tables: (data || []).map((t:any)=>({table_number:t.table_number,seats:t.seats,status:t.status})) });
  }

  if (body.action === "public_menu") {
    const { data, error } = await db.from("takeaway_menu_catalog").select("items").eq("id", "active").maybeSingle();
    if (error) return reply(500, { error: "No se pudo cargar el menú de pedidos." });
    return reply(200, { items: data?.items || [], published: !!data });
  }
  if (body.action === "create_takeaway_order") {
    const name = String(body.customer_name || "").trim().slice(0,120);
    const phone = String(body.customer_phone || "").replace(/[^0-9+]/g,"").slice(0,20);
    const digits = phone.replace(/\D/g,"");
    const fulfillment = body.fulfillment === "DELIVERY" ? "DELIVERY" : "TAKEAWAY";
    const deliveryAddress = String(body.delivery_address || "").trim().slice(0,300);
    const requested = Array.isArray(body.items) ? body.items : [];
    if (name.length < 2 || digits.length < 7 || digits.length > 15) return reply(400,{error:"Escribe tu nombre y un teléfono válido."});
    if (fulfillment === "DELIVERY" && deliveryAddress.length < 8) return reply(400,{error:"Indica una dirección completa para la entrega."});
    if (!requested.length || requested.length > 60) return reply(400,{error:"Agrega productos válidos al pedido."});
    const { data: catalog } = await db.from("takeaway_menu_catalog").select("items").eq("id","active").maybeSingle();
    if (!catalog?.items?.length) return reply(409,{error:"El menú de pedidos todavía no está publicado por administración."});
    const byId = new Map(catalog.items.map((p:any)=>[String(p.id),p]));
    const normalized:any[]=[];
    for (const raw of requested) {
      const product:any=byId.get(String(raw.product_id)), quantity=Number(raw.quantity);
      if(!product || product.available===false || !Number.isInteger(quantity) || quantity<1 || quantity>30 || product.price==null || !Number.isFinite(Number(product.price)) || Number(product.price)<0) return reply(400,{error:"Un producto no está disponible o tiene precio pendiente. Actualiza el menú."});
      normalized.push({menu_product_id:String(product.id),product_name:String(product.name).slice(0,160),quantity,unit_price:Number(product.price),line_total:Number(product.price)*quantity});
    }
    const subtotal=normalized.reduce((sum:number,x:any)=>sum+x.line_total,0);
    const orderNumber="AGT-"+crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
    const notes=requested.map((raw:any)=>{const p:any=byId.get(String(raw.product_id));const n=String(raw.note||"").trim().slice(0,180);return n?String(p?.name||"Producto")+": "+n:"";}).filter(Boolean).join(" | ");
    const kitchenNote=[String(body.kitchen_note||"").trim().slice(0,800),notes].filter(Boolean).join(" | ").slice(0,1000);
    const {data:order,error}=await db.from("sales_orders").insert({order_number:orderNumber,table_number:null,customer_name:name,customer_phone:phone,kitchen_note:kitchenNote,status:"PENDING",payment_status:"UNPAID",subtotal,tax_amount:0,total:subtotal,service_type:fulfillment,delivery_address:fulfillment==="DELIVERY"?deliveryAddress:null,delivery_status:fulfillment==="DELIVERY"?"PENDING":"NONE",takeaway_status:"AWAITING_PAYMENT",kitchen_print_status:"WAITING",is_demo:false,created_by:null,server_user_id:null,review_deadline_at:null}).select("id,order_number,customer_name,subtotal,total,payment_status,takeaway_status,created_at").single();
    if(error||!order)return reply(500,{error:"No se pudo crear el pedido. Intenta nuevamente."});
    const {error:itemError}=await db.from("sales_order_items").insert(normalized.map(x=>({...x,sales_order_id:order.id})));
    if(itemError){await db.from("sales_orders").delete().eq("id",order.id);return reply(500,{error:"No se pudieron guardar los productos."});}
    await db.from("sales_order_events").insert({sales_order_id:order.id,event_type:fulfillment==="DELIVERY"?"ONLINE_DELIVERY_ORDER_CREATED":"TAKEAWAY_ORDER_CREATED",details:{order_number:orderNumber}});
    return reply(201,{order,items:normalized,message:"Pedido recibido. Adjunta el comprobante para que Caja pueda revisarlo."});
  }
  if (body.action === "track_takeaway_order") {
    const orderNumber=String(body.order_number||"").trim().toUpperCase().slice(0,40);
    const digits=String(body.customer_phone||"").replace(/\D/g,"");
    if(!orderNumber||digits.length<7)return reply(400,{error:"Indica el número de pedido y el teléfono registrado."});
    const {data:order}=await db.from("sales_orders").select("id,order_number,customer_name,customer_phone,subtotal,tax_amount,total,payment_status,takeaway_status,created_at,payment_rejection_note,ready_for_pickup_at,picked_up_at").eq("order_number",orderNumber).in("service_type",["TAKEAWAY","DELIVERY"]).is("parent_order_id",null).eq("is_demo",false).maybeSingle();
    if(!order||String(order.customer_phone||"").replace(/\D/g,"")!==digits)return reply(404,{error:"No encontramos un pedido con esos datos."});
    const {data:items}=await db.from("sales_order_items").select("product_name,quantity,unit_price,line_total").eq("sales_order_id",order.id);
    const {id,...publicOrder}=order;
    return reply(200,{order:publicOrder,items:items||[]});
  }
  if (body.action === "submit_takeaway_proof") {
    const orderNumber=String(body.order_number||"").trim().toUpperCase().slice(0,40);
    const digits=String(body.customer_phone||"").replace(/\D/g,"");
    const mime=String(body.mime_type||""), base64=String(body.file_base64||"");
    if(!orderNumber||digits.length<7||!["image/jpeg","image/png","application/pdf"].includes(mime)||!base64||base64.length>7200000)return reply(400,{error:"Usa JPG, PNG o PDF de hasta 5 MB."});
    const {data:order}=await db.from("sales_orders").select("id,customer_phone,payment_status,payment_proof_path").eq("order_number",orderNumber).in("service_type",["TAKEAWAY","DELIVERY"]).eq("is_demo",false).maybeSingle();
    if(!order||String(order.customer_phone||"").replace(/\D/g,"")!==digits)return reply(404,{error:"No encontramos un pedido con esos datos."});
    if(order.payment_status==="PAID"||order.payment_proof_path)return reply(409,{error:"Este pedido ya tiene un comprobante enviado o pago confirmado."});
    let bytes:Uint8Array;
    try{const binary=atob(base64.replace(/^data:[^,]+,/,""));bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));}catch{return reply(400,{error:"No se pudo leer el archivo."});}
    if(bytes.length<1||bytes.length>5*1024*1024)return reply(400,{error:"El comprobante debe pesar 5 MB o menos."});
    const ext=mime==="image/jpeg"?"jpg":mime==="image/png"?"png":"pdf",path=order.id+"/"+crypto.randomUUID()+"."+ext;
    const {error:uploadError}=await db.storage.from("takeaway-payment-proofs").upload(path,bytes,{contentType:mime,upsert:false});
    if(uploadError)return reply(500,{error:"No se pudo guardar el comprobante."});
    const {error:updateError}=await db.from("sales_orders").update({payment_proof_path:path,payment_proof_submitted_at:new Date().toISOString(),takeaway_status:"PROOF_SUBMITTED"}).eq("id",order.id);
    if(updateError){await db.storage.from("takeaway-payment-proofs").remove([path]);return reply(500,{error:"No se pudo asociar el comprobante."});}
    await db.from("sales_order_events").insert({sales_order_id:order.id,event_type:"TAKEAWAY_PROOF_SUBMITTED",details:{}});
    return reply(200,{success:true,takeaway_status:"PROOF_SUBMITTED"});
  }

  const rawToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!rawToken) return reply(401, { error: "Sesión requerida." });
  const tokenHash = await sha256(rawToken);
  const { data: session } = await db.from("app_sessions").select("user_id").eq("token_hash", tokenHash).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!session) return reply(401, { error: "Sesión vencida o inválida." });
  const { data: actor } = await db.from("app_users").select("id,username,display_name,role,is_active").eq("id", session.user_id).single();
  if (!actor?.is_active) return reply(403, { error: "Usuario inactivo." });
  const role = actor.role;
  const isManager = ["Administrador", "Gerencia"].includes(role);
  const allowed = (roles: string[]) => roles.includes(role);

  if (body.action === "lookup_dgii_rnc") {
    if (!allowed(["Administrador","Gerencia","Caja","Contabilidad"])) return reply(403,{error:"No tienes permiso para consultar el registro RNC."});
    const term=String(body.term||"").trim().slice(0,120);
    const digits=term.replace(/\\D/g,"");
    if(term.length<3)return reply(400,{error:"Escribe al menos 3 caracteres para buscar."});
    let query=db.from("dgii_rnc_registry").select("rnc,legal_name,trade_name,status,tax_regime,economic_activity,taxpayer_category,local_office,source_updated_at").limit(12);
    if(digits.length===9 && /^\\d+$/.test(digits)) query=query.eq("rnc",digits);
    else query=query.ilike("legal_name","%"+term.replace(/[%,]/g," ")+"%");
    const {data,error}=await query;
    if(error)return reply(500,{error:"No se pudo consultar el registro DGII. Verifica que el catálogo esté importado."});
    const {data:latest}=await db.from("dgii_rnc_registry").select("source_updated_at").order("source_updated_at",{ascending:false}).limit(1).maybeSingle();
    return reply(200,{results:data||[],source_updated_at:latest?.source_updated_at||null,source:"Listado descargable oficial DGII"});
  }

  if (body.action === "import_dgii_rnc_batch") {
    if (role !== "Administrador") return reply(403,{error:"Solo Administración puede importar el registro DGII."});
    const records=Array.isArray(body.records)?body.records.slice(0,500):[];
    if(!records.length)return reply(400,{error:"El archivo no contiene registros válidos."});
    const normalized=records.map((r:any)=>({rnc:String(r.rnc||"").replace(/\\D/g,""),legal_name:String(r.legal_name||"").trim().slice(0,250),trade_name:String(r.trade_name||"").trim().slice(0,250)||null,status:String(r.status||"").trim().slice(0,80)||null,tax_regime:String(r.tax_regime||"").trim().slice(0,120)||null,economic_activity:String(r.economic_activity||"").trim().slice(0,250)||null,taxpayer_category:String(r.taxpayer_category||"").trim().slice(0,120)||null,local_office:String(r.local_office||"").trim().slice(0,160)||null,source_updated_at:new Date().toISOString(),updated_at:new Date().toISOString()})).filter((r:any)=>/^\\d{9}$/.test(r.rnc)&&r.legal_name);
    if(!normalized.length)return reply(400,{error:"No se encontraron filas con RNC de 9 dígitos y razón social."});
    const {error}=await db.from("dgii_rnc_registry").upsert(normalized,{onConflict:"rnc"});
    if(error)return reply(500,{error:"No se pudo importar el catálogo DGII."});
    return reply(200,{success:true,imported:normalized.length});
  }

  if (body.action === "get_lobby_media") {
    if (!isManager) return reply(403, { error: "Solo Administración o Gerencia puede administrar las imágenes." });
    const { data, error } = await db.from("app_records").select("payload").eq("module", "Lobby media").eq("record_key", "main").maybeSingle();
    if (error) return reply(500, { error: "No se pudieron consultar las imágenes del lobby." });
    return reply(200, { media: data?.payload || { slides: [], offerPhoto: null } });
  }

  if (body.action === "upload_lobby_image") {
    if (!isManager) return reply(403, { error: "Solo Administración o Gerencia puede subir imágenes." });
    const mime = String(body.mime_type || "");
    if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) return reply(400, { error: "Formato de imagen no permitido." });
    const encoded = String(body.file_base64 || "");
    if (!encoded || encoded.length > 5800000) return reply(400, { error: "La imagen está vacía o supera el límite de 4 MB." });
    const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    if (bytes.byteLength > 4 * 1024 * 1024) return reply(400, { error: "La imagen supera el límite de 4 MB." });
    const bucket = "asia-gourmet-media";
    const { error: bucketError } = await db.storage.createBucket(bucket, { public: true, fileSizeLimit: 4 * 1024 * 1024, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"] });
    if (bucketError && !String(bucketError.message || "").toLowerCase().includes("already")) return reply(500, { error: "No se pudo preparar el almacenamiento de imágenes." });
    const ext = mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
    const path = crypto.randomUUID() + "." + ext;
    const { error: uploadError } = await db.storage.from(bucket).upload(path, bytes, { contentType: mime, cacheControl: "31536000", upsert: false });
    if (uploadError) return reply(500, { error: "No se pudo guardar la fotografía." });
    const { data: publicUrl } = db.storage.from(bucket).getPublicUrl(path);
    return reply(200, { success: true, url: publicUrl.publicUrl });
  }

  if (body.action === "save_lobby_media") {
    if (!isManager) return reply(403, { error: "Solo Administración o Gerencia puede publicar las imágenes." });
    const source = body.media && typeof body.media === "object" ? body.media : {};
    const slides = Array.isArray(source.slides) ? source.slides.slice(0, 5).map((s:any,i:number)=>({id:String(s.id || "slide-"+i).slice(0,40),label:String(s.label || "Presentación "+(i+1)).slice(0,80),photo:s.photo ? String(s.photo).slice(0,1200) : null})) : [];
    const offerPhoto = source.offerPhoto ? String(source.offerPhoto).slice(0,1200) : null;
    const payload = { slides, offerPhoto };
    if (JSON.stringify(payload).length > 12000) return reply(400, { error: "La configuración de imágenes es demasiado grande." });
    const { error } = await db.from("app_records").upsert({module:"Lobby media",record_key:"main",payload,created_by:actor.id,updated_at:new Date().toISOString()},{onConflict:"module,record_key"});
    if (error) return reply(500, { error: "No se pudieron publicar las imágenes del lobby." });
    return reply(200, { success: true, media: payload });
  }


  if (body.action === "get_floor_layout") {
    const { data, error } = await db.from("app_records").select("payload").eq("module", "Restaurant floor layout").eq("record_key", "main").maybeSingle();
    if (error) return reply(500, { error: "No se pudo consultar la distribución del salón." });
    return reply(200, { layout: data?.payload || null });
  }

  if (body.action === "save_floor_layout") {
    if (!isManager) return reply(403, { error: "Solo Administración o Gerencia puede modificar la distribución del salón." });
    const source = body.layout && typeof body.layout === "object" && !Array.isArray(body.layout) ? body.layout : {};
    const payload = {
      tablePositions: source.tablePositions && typeof source.tablePositions === "object" ? source.tablePositions : {},
      floorObjectPositions: source.floorObjectPositions && typeof source.floorObjectPositions === "object" ? source.floorObjectPositions : {},
      mapItemScales: source.mapItemScales && typeof source.mapItemScales === "object" ? source.mapItemScales : {}
    };
    if (JSON.stringify(payload).length > 50000) return reply(400, { error: "La distribución del salón supera el tamaño permitido." });
    const { error } = await db.from("app_records").upsert({
      module: "Restaurant floor layout",
      record_key: "main",
      payload,
      created_by: actor.id,
      updated_at: new Date().toISOString()
    }, { onConflict: "module,record_key" });
    if (error) return reply(500, { error: "No se pudo guardar la distribución compartida del salón." });
    return reply(200, { success: true, layout: payload });
  }

  if (body.action === "publish_takeaway_menu") {
    if(role!=="Administrador")return reply(403,{error:"Solo administración puede publicar el menú."});
    const items=Array.isArray(body.items)?body.items:[];
    if(!items.length||items.length>1000)return reply(400,{error:"Menú inválido."});
    const clean=items.map((p:any)=>({id:String(p.id),name:String(p.name||"").trim().slice(0,160),description:String(p.description||"").slice(0,500),category:String(p.category||"").slice(0,100),menu:String(p.menu||"Carta Principal").slice(0,80),price:p.price==null||p.price===""?null:Number(p.price),unit:String(p.unit||"plato").slice(0,40),image:String(p.image||"").slice(0,1000),available:p.available!==false})).filter((p:any)=>p.id&&p.name&&p.price!==null&&Number.isFinite(p.price)&&p.price>=0);
    if(!clean.length)return reply(400,{error:"No hay productos con precio válido."});
    const {error}=await db.from("takeaway_menu_catalog").upsert({id:"active",items:clean,updated_at:new Date().toISOString(),updated_by:actor.id},{onConflict:"id"});
    if(error)return reply(500,{error:"No se pudo publicar el menú."});
    return reply(200,{success:true,published_count:clean.length});
  }
  if (body.action === "list_takeaway_orders") {
    if(!allowed(["Administrador","Gerencia","Caja","Cocina","Delivery"]))return reply(403,{error:"No tienes permiso para consultar pedidos para llevar."});
    const {data:orders,error}=await db.from("sales_orders").select("id,order_number,customer_name,customer_phone,delivery_address,service_type,delivery_status,kitchen_note,subtotal,tax_amount,total,payment_status,takeaway_status,created_at,payment_proof_path,payment_proof_submitted_at,payment_rejection_note,ready_for_pickup_at,picked_up_at,kitchen_print_status").in("service_type",["TAKEAWAY","DELIVERY"]).eq("is_demo",false).neq("takeaway_status","PICKED_UP").order("created_at",{ascending:false}).limit(100);
    if(error)return reply(500,{error:"No se pudieron cargar los pedidos."});
    const ids=(orders||[]).map((o:any)=>o.id);
    const {data:items}=ids.length?await db.from("sales_order_items").select("id,sales_order_id,product_name,quantity,unit_price,line_total").in("sales_order_id",ids):{data:[]};
    const proofEntries=await Promise.all((orders||[]).filter((o:any)=>o.payment_proof_path).map(async(o:any)=>{const {data}=await db.storage.from("takeaway-payment-proofs").createSignedUrl(o.payment_proof_path,300);return [o.id,data?.signedUrl||null];}));
    const proofMap=Object.fromEntries(proofEntries);
    return reply(200,{orders:(orders||[]).map((o:any)=>({...o,proof_url:proofMap[o.id]||null})),items:items||[]});
  }
  if (body.action === "review_takeaway_payment") {
    if(!allowed(["Administrador","Gerencia","Caja"]))return reply(403,{error:"Solo Caja o Gerencia puede revisar comprobantes."});
    const orderId=Number(body.order_id),decision=String(body.decision||"");
    if(!Number.isInteger(orderId)||!["APPROVE","REJECT"].includes(decision))return reply(400,{error:"Decisión inválida."});
    const {data:order}=await db.from("sales_orders").select("id,order_number,payment_status,takeaway_status,payment_proof_path,total").eq("id",orderId).in("service_type",["TAKEAWAY","DELIVERY"]).single();
    if(!order||!order.payment_proof_path||order.takeaway_status!=="PROOF_SUBMITTED")return reply(409,{error:"No hay comprobante pendiente de revisión."});
    if(decision==="REJECT"){
      const note=String(body.note||"Comprobante no válido.").trim().slice(0,300);
      const {error}=await db.from("sales_orders").update({takeaway_status:"PAYMENT_REJECTED",payment_rejection_note:note,payment_reviewed_at:new Date().toISOString(),payment_reviewed_by:actor.id}).eq("id",orderId);
      if(error)return reply(500,{error:"No se pudo rechazar el comprobante."});
      await db.from("sales_order_events").insert({sales_order_id:orderId,event_type:"TAKEAWAY_PAYMENT_REJECTED",actor_user_id:actor.id,details:{note}});
      return reply(200,{success:true,takeaway_status:"PAYMENT_REJECTED"});
    }
    const amount=Number(order.total);
    if(!Number.isFinite(amount)||amount<=0)return reply(409,{error:"El total no es válido. Caja debe revisarlo antes de confirmar."});
    const now=new Date().toISOString();
    const {data:changed,error}=await db.from("sales_orders").update({payment_status:"PAID",takeaway_status:"PAID",payment_reviewed_at:now,payment_reviewed_by:actor.id,kitchen_released_at:now,kitchen_print_status:"QUEUED"}).eq("id",orderId).eq("payment_status","UNPAID").select("id").maybeSingle();
    if(error||!changed)return reply(409,{error:"No se pudo confirmar el pago; actualiza el pedido."});
    const {error:payError}=await db.from("sales_payments").insert({sales_order_id:orderId,amount,payment_method:"TRANSFER",reference:"Comprobante verificado",recorded_by:actor.display_name||actor.username,is_demo:false});
    if(payError)return reply(500,{error:"Pago confirmado, pero hubo un problema registrándolo en Caja."});
    const {error:jobError}=await db.from("kitchen_print_jobs").upsert({sales_order_id:orderId,status:"QUEUED",station_id:"KITCHEN"},{onConflict:"sales_order_id",ignoreDuplicates:true});
    if(jobError)return reply(500,{error:"Pago confirmado, pero no se pudo crear el trabajo de cocina."});
    await db.from("sales_order_events").insert({sales_order_id:orderId,event_type:"TAKEAWAY_PAYMENT_APPROVED",actor_user_id:actor.id,details:{amount}});
    return reply(200,{success:true,takeaway_status:"PAID",kitchen_released_at:now});
  }
  if (body.action === "mark_takeaway_ready") {
    if(!allowed(["Administrador","Gerencia","Caja","Cocina"]))return reply(403,{error:"No tienes permiso para marcar pedidos listos."});
    const orderId=Number(body.order_id);
    const {data:order}=await db.from("sales_orders").select("id,takeaway_status,payment_status,parent_order_id,service_type").eq("id",orderId).in("service_type",["TAKEAWAY","DELIVERY"]).single();
    const linkedToTable=!!order?.parent_order_id;
    if(!order||(!linkedToTable&&(order.payment_status!=="PAID"||order.takeaway_status!=="PAID")))return reply(409,{error:"El pedido debe estar pagado y liberado antes de marcarlo listo."});
    const now=new Date().toISOString();
    const {error}=await db.from("sales_orders").update({takeaway_status:"READY_FOR_PICKUP",ready_for_pickup_at:now}).eq("id",orderId);
    if(error)return reply(500,{error:"No se pudo actualizar el pedido."});
    await db.from("sales_order_events").insert({sales_order_id:orderId,event_type:"TAKEAWAY_READY_FOR_PICKUP",actor_user_id:actor.id});
    return reply(200,{success:true,takeaway_status:"READY_FOR_PICKUP"});
  }
  if (body.action === "mark_takeaway_picked_up") {
    if(!allowed(["Administrador","Gerencia","Caja","Delivery"]))return reply(403,{error:"No tienes permiso para registrar la entrega."});
    const orderId=Number(body.order_id);
    const {data:order}=await db.from("sales_orders").select("id,takeaway_status,payment_status,parent_order_id,service_type").eq("id",orderId).in("service_type",["TAKEAWAY","DELIVERY"]).single();
    const linkedToTable=!!order?.parent_order_id;
    if(!order||(!linkedToTable&&order.payment_status!=="PAID")||order.takeaway_status!=="READY_FOR_PICKUP")return reply(409,{error:"El pedido todavía no está listo para retirar."});
    const now=new Date().toISOString();
    const {error}=await db.from("sales_orders").update({takeaway_status:"PICKED_UP",status:"DELIVERED",delivery_status:order.service_type==="DELIVERY"?"DELIVERED":"NONE",picked_up_at:now,picked_up_by:actor.id}).eq("id",orderId);
    if(error)return reply(500,{error:"No se pudo registrar la entrega."});
    await db.from("sales_order_events").insert({sales_order_id:orderId,event_type:"TAKEAWAY_PICKED_UP",actor_user_id:actor.id});
    return reply(200,{success:true,takeaway_status:"PICKED_UP"});
  }


  if (body.action === "list_bank_accounts") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "No tienes permiso para consultar las cuentas bancarias." });
    const { data, error } = await db.from("app_records").select("record_key,payload,updated_at").eq("module", "Cuentas bancarias").order("created_at", { ascending: true });
    if (error) return reply(500, { error: "No se pudieron cargar las cuentas bancarias." });
    return reply(200, { accounts: (data || []).map((row: any) => ({ id: row.record_key, ...row.payload, updated_at: row.updated_at })) });
  }
  if (body.action === "save_bank_account") {
    if (role !== "Administrador") return reply(403, { error: "Solo administración puede modificar las cuentas bancarias." });
    const account = body.account || {};
    const id = String(account.id || crypto.randomUUID()).slice(0, 80);
    const payload = { bank: String(account.bank || "").trim().slice(0, 100), holder: String(account.holder || "").trim().slice(0, 140), account: String(account.account || "").replace(/[^0-9A-Za-z -]/g, "").trim().slice(0, 80), type: account.type === "Corriente" ? "Corriente" : "Ahorro", currency: account.currency === "USD" ? "USD" : "DOP", active: account.active !== false };
    if (!payload.bank || !payload.holder || !payload.account) return reply(400, { error: "Completa banco, titular y número de cuenta." });
    const { data: existing } = await db.from("app_records").select("id").eq("module", "Cuentas bancarias").eq("record_key", id).maybeSingle();
    const write = existing
      ? await db.from("app_records").update({ payload, updated_at: new Date().toISOString() }).eq("module", "Cuentas bancarias").eq("record_key", id)
      : await db.from("app_records").insert({ module: "Cuentas bancarias", record_key: id, payload, created_by: actor.id });
    if (write.error) return reply(500, { error: "No se pudo guardar la cuenta bancaria." });
    return reply(200, { success: true, account: { id, ...payload } });
  }
  if (body.action === "delete_bank_account") {
    if (role !== "Administrador") return reply(403, { error: "Solo administración puede eliminar cuentas bancarias." });
    const id = String(body.account_id || "");
    const { error } = await db.from("app_records").delete().eq("module", "Cuentas bancarias").eq("record_key", id);
    if (error) return reply(500, { error: "No se pudo eliminar la cuenta bancaria." });
    return reply(200, { success: true });
  }

  const orderSelect = "id,order_number,parent_order_id,is_separate_bill,table_number,customer_name,customer_phone,kitchen_note,status,payment_status,subtotal,total,tax_amount,legal_tip_amount,takeaway_status,created_at,created_by,service_type,server_user_id,review_deadline_at,error_reported_at,kitchen_released_at,kitchen_printed_at,kitchen_print_status,received_complete_at,received_by,ready_for_pickup_at,picked_up_at,bill_requested_at,bill_printed_at,bill_printed_by";
  if (body.action === "list_tables") {
    if (!allowed(["Administrador","Gerencia","HOST / Anfitrión","Camarero","Limpieza"])) return reply(403, { error: "No tienes permiso para consultar las mesas." });
    const { data, error } = await db.from("restaurant_tables").select("table_number,seats,status,guests,assigned_user_id,updated_at").order("table_number");
    if (error) return reply(500, { error: "No se pudo cargar el mapa de mesas." });
    return reply(200, { tables: data || [] });
  }
  if (body.action === "assign_table") {
    if (!allowed(["Administrador","Gerencia","HOST / Anfitrión"])) return reply(403, { error: "No tienes permiso para asignar mesas." });
    const tableNumber = String(body.table_number || "");
    const username = String(body.target_username || "").trim().toLowerCase();
    const guests = Math.max(1, Math.min(20, Number(body.guests) || 1));
    const { data: target } = await db.from("app_users").select("id,role,is_active").eq("username", username).maybeSingle();
    if (!target?.is_active || target.role !== "Camarero") return reply(404, { error: "No se encontró un camarero activo con ese usuario." });
    const { data: changed, error } = await db.from("restaurant_tables").update({ status: "OCCUPIED", guests, assigned_user_id: target.id, updated_by: actor.id, updated_at: new Date().toISOString() }).eq("table_number", tableNumber).eq("status", "AVAILABLE").select("table_number").maybeSingle();
    if (error || !changed) return reply(409, { error: "La mesa ya no está disponible. Actualiza el mapa." });
    return reply(200, { success: true });
  }
  if (body.action === "release_table") {
    const tableNumber = String(body.table_number || "");
    const { data: table } = await db.from("restaurant_tables").select("table_number,assigned_user_id,status").eq("table_number", tableNumber).single();
    if (!table) return reply(404, { error: "Mesa no encontrada." });
    if (!isManager && !(role === "Camarero" && table.assigned_user_id === actor.id)) return reply(403, { error: "Solo el camarero responsable, Gerencia o Administración pueden liberar la mesa." });
    const { data: tableOrders, error: ordersError } = await db.from("sales_orders")
      .select("id,payment_status,status")
      .eq("table_number", tableNumber)
      .eq("service_type", "SALON")
      .eq("is_demo", false)
      .neq("status", "CANCELLED")
      .neq("payment_status", "VOID");
    if (ordersError) return reply(500, { error: "No se pudo verificar la facturación de esta mesa. Intenta nuevamente." });
    if (!tableOrders?.length || tableOrders.some((order: any) => order.payment_status !== "PAID")) {
      return reply(409, { error: "BLOQUEO: no puedes liberar esta mesa. Primero Caja debe facturar y registrar el pago completo de todas las órdenes de la mesa." });
    }
    const { data: changed, error } = await db.from("restaurant_tables")
      .update({ status: "AVAILABLE", guests: 0, assigned_user_id: null, updated_by: actor.id, updated_at: new Date().toISOString() })
      .eq("table_number", tableNumber)
      .eq("assigned_user_id", table.assigned_user_id)
      .select("table_number").maybeSingle();
    if (error || !changed) return reply(409, { error: "La mesa cambió de estado. Actualiza el mapa antes de intentar liberarla." });
    return reply(200, { success: true });
  }
  if (body.action === "list_order_history") {
    if (!allowed(["Administrador","Gerencia"])) return reply(403, { error: "Solo administración o gerencia puede consultar el historial completo." });
    const { data: orders, error } = await db.from("sales_orders").select(orderSelect).eq("is_demo", false).order("created_at", { ascending: false }).limit(500);
    if (error) return reply(500, { error: "No se pudo cargar el historial completo de órdenes." });
    const ids = (orders || []).map((o: any) => o.id);
    const serverIds = [...new Set((orders || []).map((o: any) => o.server_user_id).filter(Boolean))];
    const { data: staff } = serverIds.length ? await db.from("app_users").select("id,username,display_name").in("id", serverIds) : { data: [] };
    const staffById = new Map((staff || []).map((u: any) => [String(u.id), u]));
    const enrichedOrders = (orders || []).map((o: any) => ({ ...o, server_name: staffById.get(String(o.server_user_id))?.display_name || staffById.get(String(o.server_user_id))?.username || null }));
    const { data: items, error: itemsError } = ids.length ? await db.from("sales_order_items").select("id,sales_order_id,product_name,quantity,unit_price,line_total").in("sales_order_id", ids) : { data: [], error: null };
    if (itemsError) return reply(500, { error: "No se pudo cargar el detalle de las órdenes." });
    return reply(200, { orders: enrichedOrders, items: items || [] });
  }
  if (body.action === "list_orders") {
    if (!allowed(["Administrador","Gerencia","Camarero","Cocina","Caja"])) return reply(403, { error: "No tienes permiso para consultar comandas." });
    const now = new Date().toISOString();
    const { data: due } = await db.from("sales_orders").select("id,order_number").eq("is_demo", false).neq("status", "CANCELLED").is("error_reported_at", null).is("kitchen_released_at", null).lte("review_deadline_at", now);
    for (const item of due || []) {
      const { data: changed } = await db.from("sales_orders").update({ kitchen_released_at: now, kitchen_print_status: "QUEUED" }).eq("id", item.id).is("error_reported_at", null).is("kitchen_released_at", null).select("id").maybeSingle();
      if (changed) {
        await db.from("kitchen_print_jobs").upsert({ sales_order_id: item.id, status: "QUEUED", station_id: "KITCHEN" }, { onConflict: "sales_order_id", ignoreDuplicates: true });
        await db.from("sales_order_events").insert({ sales_order_id: item.id, event_type: "AUTO_RELEASED", details: { reason: "60-second review window expired" } });
      }
    }
    const cutoff = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data: delayed } = await db.from("sales_orders").select("id,order_number,table_number").eq("is_demo", false).not("kitchen_released_at", "is", null).is("received_complete_at", null).lt("kitchen_released_at", cutoff).neq("status", "CANCELLED");
    for (const late of delayed || []) {
      const { data: priorAlert } = await db.from("sales_order_events").select("id").eq("sales_order_id", late.id).eq("event_type", "DELAY_ALERT_SENT").limit(1);
      if (!priorAlert?.length) {
        const { data: managers } = await db.from("app_users").select("id").eq("is_active", true).in("role", ["Administrador","Gerencia"]);
        if (managers?.length) await db.from("app_notifications").insert(managers.map((manager: any) => ({ recipient_user_id: manager.id, order_id: late.id, title: "Orden pendiente de recepción", body: "La orden " + late.order_number + " (" + (late.table_number || "para llevar") + ") lleva más de 15 minutos sin confirmación del camarero." })));
        await db.from("sales_order_events").insert({ sales_order_id: late.id, event_type: "DELAY_ALERT_SENT", details: { notified_at: new Date().toISOString() } });
      }
    }
    let query = db.from("sales_orders").select(orderSelect).eq("is_demo", false).neq("status", "CANCELLED").order("created_at", { ascending: false }).limit(isManager ? 500 : 100);
    if (!isManager) query = query.neq("payment_status", "VOID").or("payment_status.neq.PAID,and(service_type.eq.TAKEAWAY,parent_order_id.is.null,takeaway_status.neq.PICKED_UP)");
    if (role === "Camarero") query = query.eq("server_user_id", actor.id);
    const { data: orders, error } = await query;
    if (error) return reply(500, { error: "No se pudieron cargar las órdenes." });
    const ids = (orders || []).map((o: any) => o.id);
    const { data: items } = ids.length ? await db.from("sales_order_items").select("id,sales_order_id,product_name,quantity,unit_price,line_total").in("sales_order_id", ids) : { data: [] };
    return reply(200, { orders: orders || [], items: items || [], user: { id: actor.id, role } });
  }
  if (body.action === "create_order") {
    if (!allowed(["Administrador","Gerencia","Camarero"])) return reply(403, { error: "No tienes permiso para crear órdenes." });
    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length || items.length > 80) return reply(400, { error: "Agrega productos válidos a la orden." });
    const normalized = items.map((item: any) => ({ product_name: String(item.name || "").slice(0, 160), quantity: Number(item.quantity), unit_price: Number(item.unit_price), line_total: Number(item.quantity) * Number(item.unit_price), menu_product_id: item.product_id ? String(item.product_id) : null }));
    if (normalized.some((x: any) => !x.product_name || !Number.isFinite(x.quantity) || x.quantity <= 0 || !Number.isFinite(x.unit_price) || x.unit_price < 0)) return reply(400, { error: "Hay productos o cantidades inválidas." });
    const menuIds = Array.from(new Set(normalized.map((x: any) => x.menu_product_id).filter(Boolean)));
    if (menuIds.length) {
      const { data: links, error: linksError } = await db.from("inventory_menu_links").select("menu_product_id,inventory_item_id").in("menu_product_id", menuIds).eq("is_demo", true).eq("active", true);
      if (linksError) return reply(500, { error: "No se pudo consultar el control de bebidas." });
      const linkMap = new Map((links || []).map((link: any) => [String(link.menu_product_id), Number(link.inventory_item_id)]));
      normalized.forEach((line: any) => { line.inventory_item_id = linkMap.get(String(line.menu_product_id)) || null; });
    }
    const subtotal = normalized.reduce((sum: number, x: any) => sum + x.line_total, 0);
    const taxAmount = Number((subtotal * 0.18).toFixed(2));
    const legalTipAmount = Number((subtotal * 0.10).toFixed(2));
    const total = Number((subtotal + taxAmount + legalTipAmount).toFixed(2));
    const orderNumber = "AG-" + Date.now().toString().slice(-8);
    const service = body.service_type === "TAKEAWAY" ? "TAKEAWAY" : "SALON";
    const parentOrderId = Number(body.parent_order_id) || null;
    const separateBill = service === "SALON" && body.separate_bill === true;
    const customerName = String(body.customer_name || "").trim().slice(0, 120);
    if (separateBill && !customerName) return reply(400, { error: "Escribe el nombre del cliente para identificar la cuenta separada." });
    let linkedParent: any = null;
    let mainAccountParent: any = null;
    if (parentOrderId) {
      if (service !== "TAKEAWAY") return reply(400, { error: "El pedido vinculado debe ser PARA LLEVAR." });
      const { data: requestedParent } = await db.from("sales_orders").select("id,parent_order_id,table_number,service_type,payment_status,server_user_id,status,is_demo").eq("id", parentOrderId).single();
      if (!requestedParent || requestedParent.is_demo || requestedParent.service_type !== "SALON" || requestedParent.payment_status !== "UNPAID" || requestedParent.status === "CANCELLED") return reply(409, { error: "La cuenta de la mesa ya no está abierta." });
      let parent = requestedParent;
      if (requestedParent.parent_order_id) {
        const { data: rootParent } = await db.from("sales_orders").select("id,parent_order_id,table_number,service_type,payment_status,server_user_id,status,is_demo").eq("id", requestedParent.parent_order_id).single();
        if (!rootParent || rootParent.is_demo || rootParent.service_type !== "SALON" || rootParent.payment_status !== "UNPAID" || rootParent.status === "CANCELLED") return reply(409, { error: "La cuenta principal de la mesa ya no está abierta." });
        parent = rootParent;
      }
      if (!isManager && parent.server_user_id !== actor.id) return reply(403, { error: "Solo el camarero responsable puede agregar pedidos a esta cuenta." });
      linkedParent = parent;
    }
    const deadline = new Date(Date.now() + 60000).toISOString();
    if (service === "SALON") {
      const tableNumber = String(body.table_number || "");
      if (!tableNumber) return reply(400, { error: "Selecciona una mesa válida." });
      const { data: reserved } = await db.from("restaurant_tables").update({ status: "OCCUPIED", assigned_user_id: actor.id, guests: Math.max(1, Number(body.guests) || 1), updated_by: actor.id, updated_at: new Date().toISOString() }).eq("table_number", tableNumber).or(`status.eq.AVAILABLE,assigned_user_id.eq.${actor.id}`).select("table_number").maybeSingle();
      if (!reserved) return reply(409, { error: "Esta mesa ya está ocupada por otro camarero o no está disponible." });
      if (!separateBill) {
        const { data: mainAccount } = await db.from("sales_orders").select("id,table_number,service_type,payment_status,server_user_id,status,is_demo").eq("table_number", tableNumber).eq("service_type", "SALON").is("parent_order_id", null).eq("payment_status", "UNPAID").eq("is_demo", false).eq("is_separate_bill", false).eq("server_user_id", actor.id).neq("status", "CANCELLED").order("created_at", { ascending: true }).limit(1).maybeSingle();
        if (mainAccount) {
          if (!isManager && mainAccount.server_user_id !== actor.id) return reply(403, { error: "La cuenta principal de esta mesa pertenece a otro camarero." });
          mainAccountParent = mainAccount;
        }
      }
    }
    const accountParentId = linkedParent?.id || mainAccountParent?.id || null;
    const { data: order, error } = await db.from("sales_orders").insert({
      order_number: orderNumber, table_number: linkedParent ? linkedParent.table_number : (service === "SALON" ? String(body.table_number || "") : null), parent_order_id: accountParentId,
      is_separate_bill: separateBill,
      customer_name: separateBill || service === "TAKEAWAY" ? customerName : null, kitchen_note: String(body.kitchen_note || "").slice(0, 1000),
      status: "PENDING", payment_status: "UNPAID", subtotal, tax_amount: taxAmount, legal_tip_amount: legalTipAmount, total, created_by: actor.id, server_user_id: actor.id,
      service_type: service, review_deadline_at: deadline, kitchen_print_status: "WAITING", is_demo: false
    }).select(orderSelect).single();
    if (error || !order) return reply(500, { error: "No se pudo registrar la orden." });
    const { error: itemError } = await db.from("sales_order_items").insert(normalized.map((x: any) => ({ ...x, sales_order_id: order.id })));
    if (itemError) { await db.from("sales_orders").delete().eq("id", order.id); return reply(500, { error: "No se pudieron guardar los productos de la orden." }); }
    await db.from("sales_order_events").insert({ sales_order_id: order.id, event_type: "ORDER_CREATED", actor_user_id: actor.id, details: { order_number: orderNumber, review_deadline_at: deadline } });
    return reply(201, { order, items: normalized, review_deadline_at: deadline });
  }
  if (body.action === "request_bill") {
    if (!allowed(["Administrador","Gerencia","Camarero"])) return reply(403, { error: "Solo el camarero responsable puede solicitar la cuenta." });
    const orderId = Number(body.order_id);
    if (!Number.isInteger(orderId)) return reply(400, { error: "Orden inválida." });
    const { data: selected } = await db.from("sales_orders").select("id,parent_order_id,table_number,service_type,server_user_id,payment_status,is_separate_bill,status,is_demo").eq("id", orderId).eq("is_demo", false).single();
    if (!selected || selected.service_type !== "SALON" || selected.payment_status !== "UNPAID" || selected.status === "CANCELLED") return reply(404, { error: "No se encontró una cuenta abierta de salón." });
    if (!isManager && selected.server_user_id !== actor.id) return reply(403, { error: "Solo el camarero responsable puede solicitar esta cuenta." });
    const rootId = selected.parent_order_id || selected.id;
    const { data: root } = await db.from("sales_orders").select("id,table_number,server_user_id,is_separate_bill,payment_status").eq("id", rootId).eq("is_demo", false).single();
    if (!root || root.payment_status !== "UNPAID") return reply(409, { error: "La cuenta ya no está abierta." });
    let rootIds = [Number(root.id)];
    if (!root.is_separate_bill) {
      let rootsQuery = db.from("sales_orders").select("id").eq("table_number", root.table_number).eq("service_type", "SALON").is("parent_order_id", null).eq("payment_status", "UNPAID").eq("is_demo", false).eq("is_separate_bill", false).neq("status", "CANCELLED");
      rootsQuery = root.server_user_id ? rootsQuery.eq("server_user_id", root.server_user_id) : rootsQuery.is("server_user_id", null);
      const { data: mainRoots, error: rootsError } = await rootsQuery;
      if (rootsError) return reply(500, { error: "No se pudo reunir la cuenta principal." });
      rootIds = (mainRoots || []).map((item: any) => Number(item.id));
    }
    const requestedAt = new Date().toISOString();
    const { error } = await db.from("sales_orders").update({ bill_requested_at: requestedAt, bill_printed_at: null, bill_printed_by: null }).in("id", rootIds);
    if (error) return reply(500, { error: "No se pudo enviar la solicitud de cuenta a Caja." });
    await db.from("sales_order_events").insert(rootIds.map((id: number) => ({ sales_order_id: id, event_type: "BILL_REQUESTED", actor_user_id: actor.id, details: { requested_at: requestedAt } })));
    return reply(200, { success: true, requested_at: requestedAt, account_ids: rootIds });
  }
  if (body.action === "mark_bill_printed") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "Solo Caja o Gerencia puede confirmar la impresión de la precuenta." });
    const orderId = Number(body.order_id);
    if (!Number.isInteger(orderId)) return reply(400, { error: "Cuenta inválida." });
    const printedAt = new Date().toISOString();
    const { data: updated, error } = await db.from("sales_orders").update({ bill_printed_at: printedAt, bill_printed_by: actor.id }).eq("id", orderId).eq("is_demo", false).not("bill_requested_at", "is", null).is("bill_printed_at", null).select("id").maybeSingle();
    if (error) return reply(500, { error: "No se pudo confirmar la impresión." });
    return reply(200, { success: true, printed: !!updated });
  }
  if (body.action === "report_error") {
    const orderId = Number(body.order_id);
    if (!Number.isInteger(orderId)) return reply(400, { error: "Orden inválida." });
    const { data: order } = await db.from("sales_orders").select("id,server_user_id,review_deadline_at,error_reported_at,kitchen_released_at").eq("id", orderId).single();
    if (!order) return reply(404, { error: "Orden no encontrada." });
    if (!isManager && !(role === "Camarero" && order.server_user_id === actor.id)) return reply(403, { error: "Solo el camarero responsable o gerencia puede reportar el error." });
    if (order.error_reported_at || order.kitchen_released_at || !order.review_deadline_at || Date.now() > new Date(order.review_deadline_at).getTime()) return reply(409, { error: "El minuto de revisión terminó o la orden ya salió a cocina." });
    const now = new Date().toISOString();
    const { error } = await db.from("sales_orders").update({ error_reported_at: now, error_reported_by: actor.id, kitchen_print_status: "HELD" }).eq("id", orderId).is("kitchen_released_at", null);
    if (error) return reply(500, { error: "No se pudo bloquear la orden." });
    await db.from("sales_order_events").insert({ sales_order_id: orderId, event_type: "ERROR_REPORTED", actor_user_id: actor.id, details: { note: String(body.note || "").slice(0, 500) } });
    const { data: managers } = await db.from("app_users").select("id").eq("is_active", true).in("role", ["Administrador","Gerencia"]);
    if (managers?.length) await db.from("app_notifications").insert(managers.map((manager: any) => ({ recipient_user_id: manager.id, order_id: orderId, created_by: actor.id, title: "Orden bloqueada por error", body: "El camarero reportó un error. La orden requiere revisión y autorización de gerencia." })));
    return reply(200, { success: true });
  }
  if (body.action === "authorize_order") {
    if (!isManager) return reply(403, { error: "Solo gerencia puede autorizar la comanda." });
    const orderId = Number(body.order_id);
    const now = new Date().toISOString();
    const { data: order, error } = await db.from("sales_orders").update({ kitchen_released_at: now, kitchen_print_status: "QUEUED" }).eq("id", orderId).not("error_reported_at", "is", null).is("kitchen_released_at", null).select("id,order_number").maybeSingle();
    if (error || !order) return reply(409, { error: "La orden no está bloqueada o ya fue autorizada." });
    await db.from("kitchen_print_jobs").upsert({ sales_order_id: orderId, status: "QUEUED", station_id: "KITCHEN" }, { onConflict: "sales_order_id", ignoreDuplicates: true });
    await db.from("sales_order_events").insert({ sales_order_id: orderId, event_type: "MANAGER_RELEASED", actor_user_id: actor.id, details: { order_number: order.order_number } });
    return reply(200, { success: true });
  }
  if (body.action === "receive_complete") {
    if (!allowed(["Administrador","Gerencia","Camarero"])) return reply(403, { error: "Solo el camarero puede confirmar la recepción." });
    const orderId = Number(body.order_id);
    const { data: order } = await db.from("sales_orders").select("id,server_user_id,kitchen_released_at,received_complete_at").eq("id", orderId).single();
    if (!order) return reply(404, { error: "Orden no encontrada." });
    if (!isManager && order.server_user_id !== actor.id) return reply(403, { error: "Solo el camarero responsable puede recibir la orden." });
    if (!order.kitchen_released_at || order.received_complete_at) return reply(409, { error: "La orden aún no está liberada o ya fue recibida." });
    await db.from("sales_orders").update({ received_complete_at: new Date().toISOString(), received_by: actor.id, status: "DELIVERED" }).eq("id", orderId);
    await db.from("sales_order_events").insert({ sales_order_id: orderId, event_type: "RECEIVED_COMPLETE", actor_user_id: actor.id, details: {} });
    return reply(200, { success: true });
  }
  if (body.action === "update_order_note") {
    if (!isManager) return reply(403, { error: "Solo gerencia puede modificar una orden." });
    const orderId = Number(body.order_id);
    const note = String(body.kitchen_note || "").slice(0, 1000);
    const { data: order } = await db.from("sales_orders").select("id,kitchen_released_at").eq("id", orderId).eq("is_demo", false).single();
    if (!order) return reply(404, { error: "Orden no encontrada." });
    const { error } = await db.from("sales_orders").update({ kitchen_note: note }).eq("id", orderId);
    if (error) return reply(500, { error: "No se pudo actualizar la observación." });
    await db.from("sales_order_events").insert({ sales_order_id: orderId, event_type: order.kitchen_released_at ? "ORDER_NOTE_CHANGED_AFTER_RELEASE" : "ORDER_NOTE_CHANGED", actor_user_id: actor.id, details: { kitchen_note: note } });
    return reply(200, { success: true, kitchen_notice_required: !!order.kitchen_released_at });
  }
  if (body.action === "reassign_order") {
    if (!isManager) return reply(403, { error: "Solo gerencia puede reasignar órdenes." });
    const orderId = Number(body.order_id);
    const username = String(body.target_username || "").trim().toLowerCase();
    const { data: target } = await db.from("app_users").select("id,username,display_name,role,is_active").eq("username", username).maybeSingle();
    if (!target?.is_active || target.role !== "Camarero") return reply(404, { error: "No se encontró un camarero activo con ese usuario." });
    const { data: order } = await db.from("sales_orders").select("id,table_number,server_user_id,payment_status,status").eq("id", orderId).eq("is_demo", false).single();
    if (!order) return reply(404, { error: "Orden no encontrada." });
    if (order.status === "CANCELLED") return reply(409, { error: "No se puede reasignar una orden cancelada." });
    const { error } = await db.from("sales_orders").update({ server_user_id: target.id }).eq("id", orderId).neq("status", "CANCELLED");
    if (error) return reply(500, { error: "No se pudo reasignar la orden." });
    if (order.table_number) await db.from("restaurant_tables").update({ assigned_user_id: target.id, updated_by: actor.id, updated_at: new Date().toISOString() }).eq("table_number", order.table_number);
    await db.from("sales_order_events").insert({ sales_order_id: orderId, event_type: "SERVER_REASSIGNED", actor_user_id: actor.id, details: { new_server_user_id: target.id } });
    return reply(200, { success: true, server_name: target.display_name || target.username });
  }
  if (body.action === "cancel_order") {
    if (!isManager) return reply(403, { error: "Solo gerencia puede cancelar órdenes." });
    const orderId = Number(body.order_id);
    if (!Number.isInteger(orderId) || orderId < 1) return reply(400, { error: "Orden inválida." });
    const { data: order } = await db.from("sales_orders").select("id,order_number,table_number,service_type,kitchen_released_at,status,payment_status").eq("id", orderId).eq("is_demo", false).single();
    if (!order) return reply(404, { error: "Orden no encontrada." });
    if (order.status === "CANCELLED") return reply(200, { success: true, already_cancelled: true, kitchen_notice_required: !!order.kitchen_released_at });
    if (order.payment_status === "PAID") return reply(409, { error: "Esta orden ya está pagada. No se puede cancelar sin registrar primero una devolución o ajuste autorizado." });
    const { data: cancelled, error } = await db.from("sales_orders").update({ status: "CANCELLED", payment_status: "VOID" }).eq("id", orderId).neq("status", "CANCELLED").select("id").maybeSingle();
    if (error) return reply(500, { error: "No se pudo cancelar la orden." });
    if (!cancelled) return reply(409, { error: "La orden cambió de estado. Actualiza la pantalla e inténtalo nuevamente." });
    if (order.service_type === "SALON" && order.table_number) {
      const { data: remaining, error: remainingError } = await db.from("sales_orders").select("id").eq("is_demo", false).eq("service_type", "SALON").eq("table_number", order.table_number).neq("status", "CANCELLED").neq("payment_status", "VOID").limit(1);
      if (!remainingError && !(remaining || []).length) {
        await db.from("restaurant_tables").update({ status: "AVAILABLE", guests: 0, assigned_user_id: null, updated_by: actor.id, updated_at: new Date().toISOString() }).eq("table_number", String(order.table_number));
      }
    }
    await db.from("sales_order_events").insert({ sales_order_id: orderId, event_type: order.kitchen_released_at ? "CANCELLED_AFTER_RELEASE" : "ORDER_CANCELLED", actor_user_id: actor.id, details: { order_number: order.order_number, requires_kitchen_notice: !!order.kitchen_released_at } });
    return reply(200, { success: true, kitchen_notice_required: !!order.kitchen_released_at });
  }
  if (body.action === "get_cash_shift_state") {
    if (!allowed(["Administrador","Gerencia","Caja","Contabilidad"])) return reply(403, { error: "No tienes permiso para consultar jornadas de caja." });
    const { data, error } = await db.from("app_records").select("id,record_key,payload,created_at").eq("module", "Jornadas de caja").order("created_at", { ascending: false }).limit(200);
    if (error) return reply(500, { error: "No se pudieron consultar las jornadas de caja." });
    const rows = (data || []).filter((row:any) => row.payload?.DEMO !== true);
    const active = rows.find((row:any) => row.payload?.status === "OPEN") || null;
    let expenses:any[] = [];
    if (active) {
      const { data: expenseRows, error: expenseError } = await db.from("app_records").select("id,record_key,payload,created_at").eq("module", "Caja chica").order("created_at", { ascending: false }).limit(500);
      if (expenseError) return reply(500, { error: "No se pudieron cargar los gastos de caja chica." });
      expenses = (expenseRows || []).filter((row:any) => row.payload?.DEMO !== true && String(row.payload?.cash_shift_id) === String(active.id));
    }
    return reply(200, { active, history: rows.slice(0,40), expenses });
  }
  if (body.action === "start_cash_shift") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "Solo Caja o Gerencia puede recibir e iniciar una jornada." });
    const openingCash = Number(body.opening_cash);
    const receivedFrom = String(body.received_from || "").trim().slice(0,120);
    if (!Number.isFinite(openingCash) || openingCash < 0 || openingCash > 10000000 || receivedFrom.length < 2) return reply(400, { error: "Indica el efectivo recibido y el nombre de quien entrega la caja." });
    const { data: openRows, error: openError } = await db.from("app_records").select("id,payload").eq("module", "Jornadas de caja").order("created_at", { ascending: false }).limit(200);
    if (openError) return reply(500, { error: "No se pudo verificar si existe una jornada abierta." });
    if ((openRows || []).some((row:any) => row.payload?.status === "OPEN" && row.payload?.DEMO !== true)) return reply(409, { error: "Ya existe una jornada de caja abierta. Debe cerrarse antes de iniciar el siguiente turno." });
    const now = new Date().toISOString();
    const payload = { status:"OPEN", opening_cash:openingCash, received_from:receivedFrom, opened_by:actor.display_name || actor.username, opened_by_user_id:actor.id, started_at:now, expected_cash:openingCash, DEMO:false };
    const key = "SHIFT-" + now.replace(/[^0-9]/g,"").slice(0,14) + "-" + actor.id;
    const { data:saved, error } = await db.from("app_records").insert({ module:"Jornadas de caja", record_key:key, payload, created_by:actor.id }).select("id,record_key,payload,created_at").single();
    if (error || !saved) return reply(500, { error: "No se pudo guardar la apertura de caja." });
    return reply(201, { success:true, shift:saved });
  }
  if (body.action === "record_petty_cash_expense") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "No tienes permiso para registrar gastos de caja chica." });
    const amount = Number(body.amount), concept = String(body.concept || "").trim().slice(0,240), category = String(body.category || "Otros").trim().slice(0,80), receipt = String(body.receipt || "").trim().slice(0,120);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000 || concept.length < 3) return reply(400, { error: "Indica un concepto y un monto válido para el gasto." });
    const { data:shift, error:shiftError } = await db.from("app_records").select("id,record_key,payload").eq("module","Jornadas de caja").eq("id",Number(body.cash_shift_id)).maybeSingle();
    if (shiftError || !shift || shift.payload?.status !== "OPEN") return reply(409, { error: "No hay una jornada de caja abierta para registrar este gasto." });
    const payload = { cash_shift_id:shift.id, amount, concept, category, receipt:receipt || null, spent_by:actor.display_name || actor.username, spent_by_user_id:actor.id, spent_at:new Date().toISOString(), DEMO:false };
    const key = "PETTY-" + Date.now() + "-" + actor.id;
    const { data:saved, error } = await db.from("app_records").insert({ module:"Caja chica", record_key:key, payload, created_by:actor.id }).select("id,record_key,payload,created_at").single();
    if (error || !saved) return reply(500, { error: "No se pudo guardar el gasto de caja chica." });
    return reply(201, { success:true, expense:saved });
  }
  if (body.action === "close_cash_shift") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "Solo Caja o Gerencia puede cerrar la jornada." });
    const shiftId = Number(body.cash_shift_id), cashCounted = Number(body.cash_counted), deliveredTo = String(body.delivered_to || "").trim().slice(0,120);
    if (!Number.isInteger(shiftId) || !Number.isFinite(cashCounted) || cashCounted < 0 || cashCounted > 10000000 || deliveredTo.length < 2) return reply(400, { error: "Indica el efectivo contado y a quién se entrega la caja." });
    const { data:shift, error:shiftError } = await db.from("app_records").select("id,record_key,payload,created_at").eq("module","Jornadas de caja").eq("id",shiftId).maybeSingle();
    if (shiftError || !shift || shift.payload?.status !== "OPEN") return reply(409, { error: "La jornada no existe o ya fue cerrada." });
    const startedAt = String(shift.payload.started_at || shift.created_at);
    const endedAt = new Date().toISOString();
    const { data:payments, error:paymentError } = await db.from("sales_payments").select("amount").eq("is_demo",false).eq("payment_method","CASH").gte("created_at",startedAt).lte("created_at",endedAt).limit(10000);
    if (paymentError) return reply(500, { error: "No se pudieron calcular los cobros en efectivo de la jornada." });
    const { data:expenseRows, error:expenseError } = await db.from("app_records").select("payload").eq("module","Caja chica").limit(1000);
    if (expenseError) return reply(500, { error: "No se pudieron calcular los gastos de caja chica." });
    const expenses = (expenseRows || []).filter((row:any) => row.payload?.DEMO !== true && String(row.payload?.cash_shift_id) === String(shift.id));
    const cashSales = (payments || []).reduce((sum:number,p:any) => sum + Number(p.amount || 0),0);
    const pettyCashTotal = expenses.reduce((sum:number,row:any) => sum + Number(row.payload?.amount || 0),0);
    const openingCash = Number(shift.payload.opening_cash || 0);
    const expected = openingCash + cashSales - pettyCashTotal;
    const difference = cashCounted - expected;
    const payload = { ...shift.payload, status:"CLOSED", ended_at:endedAt, closed_by:actor.display_name || actor.username, closed_by_user_id:actor.id, delivered_to:deliveredTo, cash_sales:cashSales, petty_cash_total:pettyCashTotal, petty_cash_count:expenses.length, expected_cash:expected, cash_counted:cashCounted, cash_difference:difference };
    const { data:saved, error } = await db.from("app_records").update({ payload }).eq("id",shift.id).eq("module","Jornadas de caja").select("id,record_key,payload,created_at").single();
    if (error || !saved) return reply(500, { error: "No se pudo guardar el cierre de la jornada." });
    return reply(200, { success:true, shift:saved });
  }
  if (body.action === "list_cash_closings") {
    if (!allowed(["Administrador","Gerencia","Caja","Contabilidad"])) return reply(403, { error: "No tienes permiso para consultar cierres de caja." });
    const { data, error } = await db.from("app_records").select("id,record_key,payload,created_at").eq("module", "Cierre de caja").order("created_at", { ascending: false }).limit(100);
    if (error) return reply(500, { error: "No se pudieron cargar los cierres de caja." });
    const realClosings = (data || []).filter((row: any) => row.payload?.DEMO !== true && !String(row.record_key || "").startsWith("DEMO-"));
    return reply(200, { closings: realClosings });
  }
  if (body.action === "close_cash_register") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "Solo Caja o Gerencia puede cerrar la caja." });
    const from = String(body.from || "").slice(0,10), to = String(body.to || "").slice(0,10);
    const cashCounted = Number(body.cash_counted);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to || !Number.isFinite(cashCounted) || cashCounted < 0) return reply(400, { error: "Indica un periodo y el efectivo contado válidos." });
    const start = from + "T00:00:00-04:00", end = new Date(new Date(to + "T00:00:00-04:00").getTime() + 86400000).toISOString();
    const { data: payments, error } = await db.from("sales_payments").select("amount,payment_method,created_at,recorded_by,reference").eq("is_demo", false).gte("created_at", start).lt("created_at", end).limit(10000);
    if (error) return reply(500, { error: "No se pudieron calcular las ventas del periodo." });
    const totals = (payments || []).reduce((acc: any, p: any) => { const method = p.payment_method || "OTHER"; acc.by_method[method] = (acc.by_method[method] || 0) + Number(p.amount || 0); acc.total += Number(p.amount || 0); if (method === "CASH") acc.cash_expected += Number(p.amount || 0); return acc; }, { total: 0, cash_expected: 0, count: 0, by_method: {} });
    totals.count = new Set((payments || []).map((p: any) => p.reference || String(p.created_at))).size;
    const payload = { from, to, total_sales: totals.total, payments_count: totals.count, by_method: totals.by_method, cash_expected: totals.cash_expected, cash_counted: cashCounted, cash_difference: cashCounted - totals.cash_expected, closed_by: actor.display_name || actor.username, closed_by_user_id: actor.id, closed_at: new Date().toISOString() };
    const key = "CLOSE-" + from + "-" + to + "-" + Date.now();
    const { data: saved, error: saveError } = await db.from("app_records").insert({ module: "Cierre de caja", record_key: key, payload, created_by: actor.id }).select("id,record_key,payload,created_at").single();
    if (saveError) return reply(500, { error: "No se pudo guardar el cierre de caja." });
    return reply(200, { success: true, closing: saved });
  }
  if (body.action === "list_sales_ledger") {
    if (!allowed(["Administrador","Gerencia","Caja","Contabilidad"])) return reply(403, { error: "No tienes permiso para consultar los registros contables." });
    const from = String(body.from || "").slice(0,10), to = String(body.to || "").slice(0,10);
    let paymentQuery = db.from("sales_payments").select("id,sales_order_id,amount,payment_method,reference,recorded_by,created_at,cash_received,change_given,bank_account_id,bank_account_bank,bank_account_number,bank_account_holder,bank_account_currency").eq("is_demo", false).order("created_at", { ascending: false }).limit(5000);
    if (from) paymentQuery = paymentQuery.gte("created_at", from + "T00:00:00-04:00");
    if (to) paymentQuery = paymentQuery.lt("created_at", new Date(new Date(to + "T00:00:00-04:00").getTime() + 86400000).toISOString());
    const { data: payments, error: paymentError } = await paymentQuery;
    if (paymentError) return reply(500, { error: "No se pudieron cargar las ventas cobradas." });
    const ids = [...new Set((payments || []).map((p: any) => p.sales_order_id))];
    const { data: orders, error: orderError } = ids.length ? await db.from("sales_orders").select("id,order_number,table_number,customer_name,server_user_id,service_type,subtotal,tax_amount,legal_tip_amount,total,created_at,parent_order_id,payment_status,status,is_demo").in("id", ids) : { data: [], error: null };
    if (orderError) return reply(500, { error: "No se pudieron cargar los detalles de las ventas." });
    const eligibleOrders = (orders || []).filter((o: any) => o.payment_status === "PAID" && o.status !== "CANCELLED" && o.is_demo !== true);
    const eligibleOrderIds = new Set(eligibleOrders.map((o: any) => o.id));
    const eligiblePayments = (payments || []).filter((p: any) => eligibleOrderIds.has(p.sales_order_id));
    const orderMap = new Map(eligibleOrders.map((o: any) => [o.id, o]));
    const userIds = [...new Set(eligibleOrders.map((o: any) => o.server_user_id).filter(Boolean))];
    const { data: servers } = userIds.length ? await db.from("app_users").select("id,display_name,username").in("id", userIds) : { data: [] };
    const serverMap = new Map((servers || []).map((u: any) => [u.id, u.display_name || u.username]));
    const { data: orderItems, error: itemsError } = ids.length ? await db.from("sales_order_items").select("sales_order_id,product_name,quantity,unit_price,line_total").in("sales_order_id", ids) : { data: [], error: null };
    if (itemsError) return reply(500, { error: "No se pudieron cargar los productos de las ventas." });
    const itemsByOrder = new Map<number, any[]>();
    for (const item of orderItems || []) { const list = itemsByOrder.get(item.sales_order_id) || []; list.push(item); itemsByOrder.set(item.sales_order_id, list); }
    const sales = eligiblePayments.map((p: any) => { const o: any = orderMap.get(p.sales_order_id) || {}; return { ...p, order_number: o.order_number || "—", table_number: o.table_number, customer_name: o.customer_name || "Cliente", server_name: serverMap.get(o.server_user_id) || "Sin asignar", service_type: o.service_type || "—", subtotal: Number(o.subtotal || 0), tax_amount: Number(o.tax_amount || 0), legal_tip_amount: Number(o.legal_tip_amount || 0), order_total: Number(o.total || p.amount || 0), order_created_at: o.created_at || null, items: itemsByOrder.get(p.sales_order_id) || [] }; });
    const totals = sales.reduce((acc: any, p: any) => { acc.total += Number(p.amount || 0); const k = p.payment_method || "OTHER"; acc.by_method[k] = (acc.by_method[k] || 0) + Number(p.amount || 0); acc.by_cashier[p.recorded_by || "Sin identificar"] = (acc.by_cashier[p.recorded_by || "Sin identificar"] || 0) + Number(p.amount || 0); acc.by_server[p.server_name || "Sin asignar"] = (acc.by_server[p.server_name || "Sin asignar"] || 0) + Number(p.amount || 0); return acc; }, { total: 0, count: 0, by_method: {}, by_cashier: {}, by_server: {} });
    totals.count = new Set(sales.map((p: any) => p.reference || String(p.id))).size;
    return reply(200, { sales, totals, from: from || null, to: to || null });
  }
  if (body.action === "record_payment") {
    if (!allowed(["Administrador","Gerencia","Caja"])) return reply(403, { error: "No tienes permiso para registrar cobros." });
    const orderId = Number(body.order_id);
    const methodMap: Record<string,string> = { "Efectivo":"CASH", "Tarjeta":"CARD", "Transferencia":"TRANSFER", "Depósito":"DEPOSIT" };
    const method = methodMap[String(body.payment_method || "")];
    if (!Number.isInteger(orderId) || !method) return reply(400, { error: "Datos de cobro inválidos." });
    let fiscalInvoiceDetails: any = null;
    if (body.fiscal_invoice && typeof body.fiscal_invoice === "object") {
      const legalName = String(body.fiscal_invoice.legal_name || "").trim().slice(0, 180);
      const idType = String(body.fiscal_invoice.id_type || "");
      const idNumber = String(body.fiscal_invoice.id_number || "").replace(/\D/g, "");
      if (!legalName || !["RNC", "CEDULA"].includes(idType) || !((idType === "RNC" && idNumber.length === 9) || (idType === "CEDULA" && idNumber.length === 11))) {
        return reply(400, { error: "Los datos del comprobante fiscal no son válidos." });
      }
      fiscalInvoiceDetails = { legal_name: legalName, identification_type: idType, identification_number: idNumber };
    }
    const { data: selected } = await db.from("sales_orders").select("id,total,payment_status,table_number,parent_order_id,service_type,is_separate_bill").eq("id", orderId).eq("is_demo", false).single();
    if (!selected || selected.payment_status !== "UNPAID") return reply(404, { error: "Cuenta no encontrada o ya cobrada." });
    const parentId = selected.parent_order_id || selected.id;
    const { data: root } = await db.from("sales_orders").select("id,order_number,table_number,service_type,is_separate_bill,server_user_id").eq("id", parentId).eq("is_demo", false).single();
    if (!root) return reply(404, { error: "No se encontró la cuenta principal." });
    let rootIds = [Number(parentId)];
    if (root.service_type === "SALON" && !root.is_separate_bill && root.table_number) {
      let rootsQuery = db.from("sales_orders").select("id").eq("table_number", root.table_number).eq("service_type", "SALON").is("parent_order_id", null).eq("payment_status", "UNPAID").eq("is_demo", false).eq("is_separate_bill", false).neq("status", "CANCELLED");
      rootsQuery = root.server_user_id ? rootsQuery.eq("server_user_id", root.server_user_id) : rootsQuery.is("server_user_id", null);
      const { data: mainRoots, error: rootsError } = await rootsQuery;
      if (rootsError) return reply(500, { error: "No se pudieron reunir las órdenes de la cuenta principal." });
      rootIds = Array.from(new Set([Number(parentId), ...(mainRoots || []).map((x: any) => Number(x.id))]));
    }
    const idList = rootIds.join(",");
    const { data: groupOrders, error: groupError } = await db.from("sales_orders").select("id,total,payment_status,table_number,parent_order_id,service_type,received_complete_at").eq("is_demo", false).eq("payment_status", "UNPAID").or(`id.in.(${idList}),parent_order_id.in.(${idList})`);
    if (groupError || !groupOrders?.length) return reply(500, { error: "No se pudo calcular la cuenta completa." });
    if (selected.service_type === "SALON" && groupOrders.some((item: any) => item.service_type === "SALON" && !item.received_complete_at)) return reply(409, { error: "No se puede cobrar todavía: el camarero debe marcar como RECIBIDA COMPLETA cada orden de salón después de recogerla de cocina." });
    const amount = groupOrders.reduce((sum: number, item: any) => sum + Number(item.total || 0), 0);
    if (!Number.isFinite(amount) || amount <= 0) return reply(409, { error: "La cuenta no tiene un total válido." });
    const cashReceived = method === "CASH" ? Number(body.cash_received) : amount;
    if (method === "CASH" && (!Number.isFinite(cashReceived) || cashReceived < amount)) return reply(400, { error: "El efectivo recibido no puede ser menor que el total de la cuenta." });
    const changeGiven = method === "CASH" ? Math.max(0, cashReceived - amount) : 0;
    const paymentReference = String(body.reference || "").slice(0,120);
    let bankAccount: any = null;
    if (method === "TRANSFER" || method === "DEPOSIT") {
      const bankAccountId = String(body.bank_account_id || "").trim();
      if (!bankAccountId) return reply(400, { error: "Selecciona la cuenta bancaria donde se recibió el pago." });
      const { data: bankRow, error: bankError } = await db.from("app_records").select("record_key,payload").eq("module", "Cuentas bancarias").eq("record_key", bankAccountId).maybeSingle();
      if (bankError) return reply(500, { error: "No se pudo verificar la cuenta bancaria seleccionada." });
      if (!bankRow || bankRow.payload?.active !== true) return reply(400, { error: "La cuenta bancaria seleccionada no está activa." });
      bankAccount = { id: bankRow.record_key, bank: String(bankRow.payload.bank || ""), number: String(bankRow.payload.account || ""), holder: String(bankRow.payload.holder || ""), currency: String(bankRow.payload.currency || "DOP") };
    }
    const payments = groupOrders.map((item: any) => ({ sales_order_id: item.id, amount: Number(item.total || 0), payment_method: method, reference: paymentReference, recorded_by: actor.display_name || actor.username, cash_received: item.id === Number(parentId) && method === "CASH" ? cashReceived : null, change_given: item.id === Number(parentId) && method === "CASH" ? changeGiven : null, bank_account_id: bankAccount?.id || null, bank_account_bank: bankAccount?.bank || null, bank_account_number: bankAccount?.number || null, bank_account_holder: bankAccount?.holder || null, bank_account_currency: bankAccount?.currency || null, is_demo: false }));
    const { error: paymentError } = await db.from("sales_payments").insert(payments);
    if (paymentError) return reply(500, { error: "No se pudo registrar el pago." });
    const ids = groupOrders.map((item: any) => item.id);
    const { error: updateError } = await db.from("sales_orders").update({ payment_status: "PAID" }).in("id", ids).eq("payment_status", "UNPAID");
    if (updateError) return reply(500, { error: "El pago se registró, pero no se pudo actualizar la cuenta. Contacta a gerencia." });
    await db.from("sales_order_events").insert(groupOrders.map((item: any) => ({ sales_order_id: item.id, event_type: "PAYMENT_RECORDED", actor_user_id: actor.id, details: { amount: Number(item.total || 0), group_total: amount, payment_method: method, account_root_ids: rootIds } })));
    let fiscalInvoiceQueued = false;
    if (fiscalInvoiceDetails) {
      const requestKey = "invoice-" + String(parentId);
      const invoicePayload = {
        order_ids: ids,
        order_number: String(root.order_number || paymentReference || "Cuenta " + parentId).slice(0, 120),
        legal_name: fiscalInvoiceDetails.legal_name,
        identification_type: fiscalInvoiceDetails.identification_type,
        identification_number: fiscalInvoiceDetails.identification_number,
        amount,
        payment_method: method,
        status: "PENDING_PROVIDER",
        provider_status: "NOT_CONFIGURED",
        requested_at: new Date().toISOString(),
        requested_by: actor.id,
        requested_by_name: actor.display_name || actor.username,
        note: "Solicitud registrada. Pendiente de conexión y emisión con el facturador electrónico."
      };
      const { error: invoiceError } = await db.from("app_records").upsert({
        module: "Facturación electrónica",
        record_key: requestKey,
        payload: invoicePayload,
        created_by: actor.id,
        updated_at: new Date().toISOString()
      }, { onConflict: "module,record_key" });
      if (!invoiceError) {
        fiscalInvoiceQueued = true;
        await db.from("sales_order_events").insert(ids.map((id: number) => ({
          sales_order_id: id,
          event_type: "FISCAL_INVOICE_REQUESTED",
          actor_user_id: actor.id,
          details: { legal_name: legalName, identification_type: idType, identification_number: idNumber, amount }
        })));
      }
    }
    const tableNumber = selected.table_number;
    if (tableNumber) { const { data: otherOpen } = await db.from("sales_orders").select("id").eq("table_number", tableNumber).eq("payment_status", "UNPAID").eq("is_demo", false).limit(1); if (!otherOpen?.length) await db.from("restaurant_tables").update({ status: "PAID", updated_by: actor.id, updated_at: new Date().toISOString() }).eq("table_number", tableNumber); }
    return reply(200, { success: true, amount, paid_order_ids: ids, account_root_ids: rootIds, fiscal_invoice_queued: fiscalInvoiceQueued });
  }
  if (body.action === "list_fiscal_invoice_requests") {
    if (!allowed(["Administrador", "Gerencia", "Contabilidad"])) return reply(403, { error: "No tienes permiso para consultar solicitudes de facturación fiscal." });
    const { data, error } = await db.from("app_records").select("id,record_key,payload,created_at,updated_at").eq("module", "Facturación electrónica").order("created_at", { ascending: false }).limit(100);
    if (error) return reply(500, { error: "No se pudieron cargar las solicitudes de facturación electrónica." });
    return reply(200, { requests: (data || []).map((row: any) => ({ id: row.id, record_key: row.record_key, created_at: row.created_at, updated_at: row.updated_at, ...(row.payload || {}) })) });
  }
  return reply(400, { error: "Acción no válida." });
});