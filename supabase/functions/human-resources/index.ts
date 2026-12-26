import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import scrypt from "npm:scrypt-js@3.0.1";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: cors });
const roles = ["Administrador","Gerencia","Recursos Humanos","Camarero","Cocina","Caja","Almacén","Contabilidad","Delivery","HOST / Anfitrión","Limpieza"];
const clean = (v: unknown, max = 500) => String(v ?? "").trim().slice(0,max);
const money = (v: unknown) => { const n=Number(v ?? 0); return Number.isFinite(n) && n >= 0 ? Math.round(n*100)/100 : 0; };
async function sha256(value: string) { const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)); return Array.from(new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,"0")).join(""); }
function toHex(bytes: Uint8Array) { return Array.from(bytes).map(b=>b.toString(16).padStart(2,"0")).join(""); }

Deno.serve(async (req: Request) => {
 if(req.method==="OPTIONS") return new Response("ok",{headers:cors});
 if(req.method!=="POST") return reply(405,{error:"Método no permitido."});
 try {
  const url=Deno.env.get("SUPABASE_URL")!;
  const secretKeys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
  const db=createClient(url,secretKeys.default,{auth:{persistSession:false,autoRefreshToken:false}});
  const body=await req.json().catch(()=>null);
  if(!body || typeof body!=="object") return reply(400,{error:"Solicitud inválida."});
  const rawToken=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!rawToken) return reply(401,{error:"Sesión requerida."});
  const tokenHash=await sha256(rawToken);
  const {data:session}=await db.from("app_sessions").select("user_id").eq("token_hash",tokenHash).gt("expires_at",new Date().toISOString()).maybeSingle();
  if(!session) return reply(401,{error:"Sesión vencida o inválida."});
  const {data:actor}=await db.from("app_users").select("id,username,display_name,role,is_active").eq("id",session.user_id).single();
  if(!actor?.is_active || !["Administrador","Gerencia","Recursos Humanos"].includes(actor.role)) return reply(403,{error:"Solo Administración o Recursos Humanos puede gestionar estos registros."});
  const isAdmin=actor.role==="Administrador";
  const action=clean(body.action,60);
  const canManage=()=>true;
  if(action==="list") {
   const [{data:employees,error:e1},{data:availableUsers,error:usersError},{data:leaves,error:e2},{data:attendance,error:e3},{data:compliance,error:e4},{data:salaryHistory,error:e5},{data:shifts,error:e6}]=await Promise.all([
    db.from("hr_employees").select("*,linked_user:app_users(id,username,role,is_active,pin_enabled)").order("full_name"),
    db.from("hr_leave_records").select("*,employee:hr_employees(id,employee_code,full_name,position)").order("start_date",{ascending:false}).limit(500),
    db.from("hr_attendance").select("*,employee:hr_employees(id,employee_code,full_name,position)").order("work_date",{ascending:false}).limit(500),
    db.from("hr_compliance_records").select("*,employee:hr_employees(id,employee_code,full_name,position)").order("due_date",{ascending:true}).limit(500),
    db.from("hr_salary_history").select("*,employee:hr_employees(id,employee_code,full_name)").order("effective_date",{ascending:false}).limit(1000),
    db.from("hr_shifts").select("*,employee:hr_employees(id,employee_code,full_name,position)").order("shift_date",{ascending:false}).limit(500)
   ]);
   if(e1||usersError||e2||e3||e4||e5||e6) return reply(500,{error:"No se pudieron cargar todos los registros de Recursos Humanos."});
   let payroll:any[]=[];
   if(isAdmin){const {data,error}=await db.from("hr_payroll_entries").select("*,employee:hr_employees(id,employee_code,full_name,position,salary)").order("period_start",{ascending:false}).limit(1000);if(error)return reply(500,{error:"No se pudo cargar la nómina."});payroll=data||[];}
   return reply(200,{employees:employees||[],available_users:availableUsers||[],leaves:leaves||[],attendance:attendance||[],compliance:compliance||[],salary_history:salaryHistory||[],shifts:shifts||[],payroll,is_admin:isAdmin});
  }
  if(action==="save_employee") {
   const x=body.employee||{};
   const name=clean(x.full_name,180),position=clean(x.position,120),start=clean(x.start_date,10),salary=money(x.salary);
   if(!name||!position||!/^\d{4}-\d{2}-\d{2}$/.test(start))return reply(400,{error:"Nombre, puesto y fecha de inicio son obligatorios."});
   const linkedUserId=x.linked_user_id?Number(x.linked_user_id):null;
   if(linkedUserId!==null&&!Number.isInteger(linkedUserId))return reply(400,{error:"Selecciona una cuenta de acceso válida."});
   if(linkedUserId!==null){const {data:linkedUser}=await db.from("app_users").select("id,is_active").eq("id",linkedUserId).eq("is_active",true).maybeSingle();if(!linkedUser)return reply(400,{error:"La cuenta seleccionada no existe o está inactiva."});const {data:otherLink}=await db.from("hr_employees").select("id").eq("linked_user_id",linkedUserId).neq("id",x.id?Number(x.id):0).maybeSingle();if(otherLink)return reply(409,{error:"Esa cuenta ya está vinculada a otro expediente laboral."});}
   const payload={linked_user_id:linkedUserId,full_name:name,national_id:clean(x.national_id,30)||null,phone:clean(x.phone,40)||null,email:clean(x.email,160)||null,address:clean(x.address,500)||null,emergency_contact_name:clean(x.emergency_contact_name,160)||null,emergency_contact_phone:clean(x.emergency_contact_phone,40)||null,position,department:clean(x.department,100)||null,start_date:start,salary,salary_frequency:["Mensual","Quincenal","Semanal","Por hora"].includes(x.salary_frequency)?x.salary_frequency:"Mensual",contract_type:["Indefinido","Por tiempo definido","Por obra o servicio"].includes(x.contract_type)?x.contract_type:"Indefinido",employment_status:["Activo","Licencia","Suspendido","Baja"].includes(x.employment_status)?x.employment_status:"Activo",tss_nss:clean(x.tss_nss,40)||null,tss_registered:!!x.tss_registered,tss_registration_date:clean(x.tss_registration_date,10)||null,notes:clean(x.notes,2000)||null,updated_by:actor.id,updated_at:new Date().toISOString()};
   let saved:any;
   if(x.id){const {data,error}=await db.from("hr_employees").update(payload).eq("id",Number(x.id)).select("*").single();if(error)return reply(400,{error:"No se pudo actualizar el empleado: "+error.message});saved=data;}
   else {const {data,error}=await db.from("hr_employees").insert({...payload,created_by:actor.id}).select("*").single();if(error)return reply(400,{error:"No se pudo registrar el empleado: "+error.message});saved=data;const code="AG-EMP-"+String(saved.id).padStart(5,"0");const {data:withCode,error:codeError}=await db.from("hr_employees").update({employee_code:code}).eq("id",saved.id).select("*").single();if(!codeError)saved=withCode;}
   if(saved.linked_user_id){await db.from("app_users").update({display_name:saved.full_name,updated_at:new Date().toISOString(),...(saved.employment_status==="Baja"?{is_active:false}:{})}).eq("id",saved.linked_user_id);if(saved.employment_status==="Baja")await db.from("app_sessions").delete().eq("user_id",saved.linked_user_id);}
   return reply(200,{employee:saved});
  }
  if(action==="create_access") {
   const employeeId=Number(body.employee_id),username=clean(body.username,80).toLowerCase(),password=String(body.password||""),role=clean(body.role,80);
   if(!Number.isInteger(employeeId)||!username||!/^[-a-z0-9._]{3,80}$/.test(username)||password.length<8||password.length>256||!roles.includes(role))return reply(400,{error:"Indica usuario válido, contraseña de al menos 8 caracteres y rol."});
   if(!isAdmin && ["Administrador","Gerencia"].includes(role))return reply(403,{error:"Solo el administrador puede asignar roles de Administrador o Gerencia."});
   const {data:employee}=await db.from("hr_employees").select("id,full_name,employment_status,linked_user_id").eq("id",employeeId).single();
   if(!employee||employee.employment_status==="Baja")return reply(404,{error:"Empleado no encontrado o dado de baja."});
   if(employee.linked_user_id)return reply(409,{error:"Este empleado ya tiene un perfil vinculado."});
   const {data:duplicate}=await db.from("app_users").select("id").eq("username",username).maybeSingle();
   if(duplicate)return reply(409,{error:"Ese nombre de usuario ya está ocupado."});
   const salt=crypto.getRandomValues(new Uint8Array(16));
   const derived=await scrypt.scrypt(new TextEncoder().encode(password),salt,16384,8,1,64);
   const hash="scrypt$"+toHex(salt)+"$"+toHex(derived);
   const {data:user,error}=await db.from("app_users").insert({username,display_name:employee.full_name,role,password_hash:hash,must_change_password:false,is_active:true}).select("id,username,display_name,role,is_active,pin_enabled").single();
   if(error)return reply(400,{error:"No se pudo crear el perfil: "+error.message});
   const {error:linkError}=await db.from("hr_employees").update({linked_user_id:user.id,updated_by:actor.id,updated_at:new Date().toISOString()}).eq("id",employeeId);
   if(linkError){await db.from("app_users").update({is_active:false}).eq("id",user.id);return reply(500,{error:"El perfil se creó, pero no se pudo enlazar al empleado. Contacta al administrador."});}
   return reply(200,{user});
  }
  if(action==="revoke_access") {
   if(!["Administrador","Gerencia"].includes(actor.role))return reply(403,{error:"Solo Administrador o Gerencia puede revocar cuentas de acceso."});
   const employeeId=Number(body.employee_id);
   if(!Number.isInteger(employeeId))return reply(400,{error:"Empleado inválido."});
   const {data:employee}=await db.from("hr_employees").select("id,linked_user_id").eq("id",employeeId).maybeSingle();
   if(!employee)return reply(404,{error:"Empleado no encontrado."});
   if(!employee.linked_user_id)return reply(404,{error:"Este empleado no tiene una cuenta vinculada."});
   const {error}=await db.from("app_users").update({is_active:false,updated_at:new Date().toISOString()}).eq("id",employee.linked_user_id);
   if(error)return reply(500,{error:"No se pudo revocar el acceso del usuario."});
   const {error:sessionError}=await db.from("app_sessions").delete().eq("user_id",employee.linked_user_id);
   if(sessionError)return reply(500,{error:"La cuenta fue desactivada, pero no se pudieron cerrar todas las sesiones. Contacta al administrador."});
   return reply(200,{success:true,access_revoked:true});
  }
  if(action==="update_access") {
   const employeeId=Number(body.employee_id),role=clean(body.role,80),active=!!body.is_active;
   if(!Number.isInteger(employeeId)||!roles.includes(role))return reply(400,{error:"Datos de perfil inválidos."});
   if(!isAdmin&&["Administrador","Gerencia"].includes(role))return reply(403,{error:"Solo el administrador puede asignar esos roles."});
   const {data:employee}=await db.from("hr_employees").select("id,linked_user_id").eq("id",employeeId).single();
   if(!employee?.linked_user_id)return reply(404,{error:"Este empleado todavía no tiene perfil de acceso."});
   const {error}=await db.from("app_users").update({role,is_active:active,updated_at:new Date().toISOString()}).eq("id",employee.linked_user_id);
   if(error)return reply(400,{error:"No se pudo actualizar el perfil."});
   if(!active)await db.from("app_sessions").delete().eq("user_id",employee.linked_user_id);
   return reply(200,{success:true});
  }
  if(action==="save_leave") {
   const x=body.record||{},employeeId=Number(x.employee_id),start=clean(x.start_date,10),end=clean(x.end_date,10),days=Number(x.days);
   if(!Number.isInteger(employeeId)||!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<start||!Number.isFinite(days)||days<=0)return reply(400,{error:"Completa empleado, fechas y cantidad de días."});
   const types=["Vacaciones","Permiso pagado","Permiso no pagado","Licencia médica","Licencia especial","Ausencia"],statuses=["Pendiente","Aprobado","Rechazado","Disfrutado","Cancelado"];
   if(!types.includes(x.leave_type)||!statuses.includes(x.status||"Pendiente"))return reply(400,{error:"Tipo o estado de permiso inválido."});
   const payload={employee_id:employeeId,leave_type:x.leave_type,start_date:start,end_date:end,days,reason:clean(x.reason,1000)||null,status:x.status||"Pendiente",paid_amount:money(x.paid_amount),approved_by:(x.status==="Aprobado"||x.status==="Disfrutado")?actor.id:null};
   const {data,error}=x.id?await db.from("hr_leave_records").update({...payload,updated_at:new Date().toISOString()}).eq("id",Number(x.id)).select("*").single():await db.from("hr_leave_records").insert({...payload,created_by:actor.id}).select("*").single();
   if(error)return reply(400,{error:"No se pudo guardar la solicitud: "+error.message});
   return reply(200,{record:data});
  }
  if(action==="save_shift") {
   const x=body.record||{},employeeId=Number(x.employee_id),date=clean(x.shift_date,10),start=clean(x.start_time,5),end=clean(x.end_time,5),status=clean(x.status||"Programado",30);
   if(!Number.isInteger(employeeId)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(start)||!/^\d{2}:\d{2}$/.test(end)||start===end||!["Programado","Completado","Ausencia","Cancelado"].includes(status))return reply(400,{error:"Completa empleado, fecha, hora de entrada y salida."});
   const payload={employee_id:employeeId,shift_date:date,start_time:start,end_time:end,station:clean(x.station,100)||null,status,notes:clean(x.notes,1000)||null,created_by:actor.id,updated_at:new Date().toISOString()};
   const {data,error}=await db.from("hr_shifts").upsert(payload,{onConflict:"employee_id,shift_date"}).select("*").single();
   if(error)return reply(400,{error:"No se pudo guardar el turno: "+error.message});
   return reply(200,{record:data});
  }
  if(action==="save_attendance") {
   const x=body.record||{},employeeId=Number(x.employee_id),date=clean(x.work_date,10),status=clean(x.status,30);
   if(!Number.isInteger(employeeId)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!["Presente","Tardanza","Ausente","Permiso","Vacaciones","Licencia"].includes(status))return reply(400,{error:"Completa empleado, fecha y estado de asistencia."});
   const payload={employee_id:employeeId,work_date:date,check_in:clean(x.check_in,5)||null,check_out:clean(x.check_out,5)||null,status,notes:clean(x.notes,1000)||null,recorded_by:actor.id};
   const {data,error}=await db.from("hr_attendance").upsert(payload,{onConflict:"employee_id,work_date"}).select("*").single();
   if(error)return reply(400,{error:"No se pudo guardar la asistencia: "+error.message});
   return reply(200,{record:data});
  }
  if(action==="save_payroll") {
   if(!isAdmin)return reply(403,{error:"La nómina es de acceso exclusivo del administrador."});
   const x=body.record||{},employeeId=Number(x.employee_id),start=clean(x.period_start,10),end=clean(x.period_end,10);
   if(!Number.isInteger(employeeId)||!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||end<start)return reply(400,{error:"Selecciona empleado y un período válido."});
   const base=money(x.base_salary),comm=money(x.commissions),overtime=money(x.overtime_amount),bonus=money(x.bonuses),other=money(x.other_earnings);
   const gross=base+comm+overtime+bonus+other,tips=money(x.tips_distributed),afp=money(x.afp_employee),sfs=money(x.sfs_employee),isr=money(x.isr_employee),deductions=money(x.other_deductions),net=Math.max(0,gross+tips-afp-sfs-isr-deductions);
   const payload={employee_id:employeeId,period_start:start,period_end:end,pay_date:clean(x.pay_date,10)||null,base_salary:base,commissions:comm,overtime_amount:overtime,bonuses:bonus,other_earnings:other,tips_distributed:tips,gross_amount:gross,afp_employee:afp,sfs_employee:sfs,isr_employee:isr,other_deductions:deductions,net_amount:net,afp_employer:money(x.afp_employer),sfs_employer:money(x.sfs_employer),srl_employer:money(x.srl_employer),infotep_employer:money(x.infotep_employer),status:["Pendiente","Pagado","Anulado"].includes(x.status)?x.status:"Pendiente",payment_method:clean(x.payment_method,50)||null,payment_reference:clean(x.payment_reference,120)||null,notes:clean(x.notes,1000)||null,created_by:actor.id,updated_at:new Date().toISOString()};
   const {data,error}=x.id?await db.from("hr_payroll_entries").update(payload).eq("id",Number(x.id)).select("*").single():await db.from("hr_payroll_entries").upsert(payload,{onConflict:"employee_id,period_start,period_end"}).select("*").single();
   if(error)return reply(400,{error:"No se pudo guardar la nómina: "+error.message});
   return reply(200,{record:data});
  }
  if(action==="save_compliance") {
   const x=body.record||{},employeeId=x.employee_id?Number(x.employee_id):null;
   const types=["TSS","AFP","SFS","SRL","INFOTEP","ISR","Regalía pascual","Vacaciones","Preaviso","Cesantía","Bonificación","Otro"],statuses=["Pendiente","Pagado","Presentado","No aplica"];
   if(!types.includes(x.record_type)||!statuses.includes(x.status||"Pendiente"))return reply(400,{error:"Selecciona un tipo y estado válido."});
   const payload={employee_id:employeeId,record_type:x.record_type,period_start:clean(x.period_start,10)||null,period_end:clean(x.period_end,10)||null,due_date:clean(x.due_date,10)||null,amount:money(x.amount),status:x.status||"Pendiente",reference:clean(x.reference,120)||null,notes:clean(x.notes,1000)||null,recorded_by:actor.id,updated_at:new Date().toISOString()};
   const {data,error}=x.id?await db.from("hr_compliance_records").update(payload).eq("id",Number(x.id)).select("*").single():await db.from("hr_compliance_records").insert(payload).select("*").single();
   if(error)return reply(400,{error:"No se pudo guardar el registro: "+error.message});
   return reply(200,{record:data});
  }
  return reply(400,{error:"Acción no válida."});
 } catch(error) {
  console.error("human-resources error:",error instanceof Error?error.message:String(error));
  return reply(500,{error:"Error interno en Recursos Humanos. Inténtalo nuevamente."});
 }
});