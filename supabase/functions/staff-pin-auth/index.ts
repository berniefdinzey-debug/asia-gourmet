import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import bcrypt from "npm:bcryptjs@2.4.3";
import scrypt from "npm:scrypt-js@3.0.1";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: cors });
async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function fromHex(hex: string) { return new Uint8Array(hex.match(/.{1,2}/g)?.map((v) => parseInt(v, 16)) || []); }
function toHex(bytes: Uint8Array) { return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join(""); }

async function pbkdf2Hash(value: string, iterations = 310000) {
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(value),"PBKDF2",false,["deriveBits"]);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations},key,256));
 const hex=(v:Uint8Array)=>Array.from(v).map(b=>b.toString(16).padStart(2,"0")).join("");
 return "pbkdf2$sha256$"+iterations+"$"+hex(salt)+"$"+hex(bits);
}
async function verifyStoredSecret(value:string,stored:string) {
 if(stored?.startsWith("pbkdf2$sha256$")){
  const [_,__,rounds,saltHex,expected]=stored.split("$");
  const salt=new Uint8Array((saltHex.match(/.{2}/g)||[]).map(x=>parseInt(x,16)));
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(value),"PBKDF2",false,["deriveBits"]);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:Number(rounds)},key,256));
  const actual=Array.from(bits).map(b=>b.toString(16).padStart(2,"0")).join("");
  return actual===expected;
 }
 return stored?.startsWith("$2") ? await bcrypt.compare(value,stored) : false;
}


async function pbkdf2Hash(value: string, iterations = 310000) {
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(value),"PBKDF2",false,["deriveBits"]);
 const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations},key,256));
 const hex=(v:Uint8Array)=>Array.from(v).map(b=>b.toString(16).padStart(2,"0")).join("");
 return "pbkdf2$sha256$"+iterations+"$"+hex(salt)+"$"+hex(bits);
}
async function verifyStoredSecret(value:string,stored:string) {
 if(stored?.startsWith("pbkdf2$sha256$")){
  const [_,__,rounds,saltHex,expected]=stored.split("$");
  const salt=new Uint8Array((saltHex.match(/.{2}/g)||[]).map(x=>parseInt(x,16)));
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(value),"PBKDF2",false,["deriveBits"]);
  const bits=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:Number(rounds)},key,256));
  const actual=Array.from(bits).map(b=>b.toString(16).padStart(2,"0")).join("");
  return actual===expected;
 }
 return stored?.startsWith("$2") ? await bcrypt.compare(value,stored) : false;
}

async function issueSession(db: any, user: any, req: Request, body: Record<string, unknown>) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const tokenHash = await sha256(token);
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  const { error } = await db.from("app_sessions").insert({ user_id: user.id, token_hash: tokenHash, expires_at: expiresAt, device_label: String(body.device_label || "").trim().slice(0,160) || null, user_agent: String(req.headers.get("user-agent") || "").slice(0,300) || null, ip_hash: await sha256(req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown") });
  if (error) throw error;
  await db.from("app_users").update({ last_login_at: new Date().toISOString() }).eq("id", user.id);
  return { success: true, token, expires_at: expiresAt, user: { id: user.id, username: user.username, display_name: user.display_name, role: user.role } };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Método no permitido." });
  try {
  const url = Deno.env.get("SUPABASE_URL")!;
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const serviceKey = secretKeys.default;
  if (!url || !serviceKey) return reply(500, { error: "Servicio de acceso no configurado." });
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply(400, { error: "Solicitud inválida." }); }

  if (body.action === "password_login") {
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!username || !password || password.length > 256) return reply(400, { error: "Completa usuario y contraseña." });
    const { data: user } = await db.from("app_users").select("id,username,display_name,role,password_hash,is_active").eq("username", username).maybeSingle();
    let valid = false;
    if (user?.is_active && user.password_hash?.startsWith("pbkdf2$sha256$")) { try { valid = await verifyStoredSecret(password, user.password_hash); } catch { valid = false; } }
    else if (user?.is_active && user.password_hash?.startsWith("pbkdf2$sha256$")) { try { valid = await verifyStoredSecret(password, user.password_hash); } catch { valid = false; } }
    else if (user?.is_active && user.password_hash?.startsWith("scrypt$")) {
      try {
        const [, salt, expected] = user.password_hash.split("$");
        const actual = await scrypt.scrypt(new TextEncoder().encode(password), fromHex(salt), 16384, 8, 1, 64);
        valid = toHex(actual) === expected;
      } catch { valid = false; }
    }
    if (!valid) return reply(401, { error: "Usuario o contraseña incorrectos." });
    try { return reply(200, await issueSession(db, user, req, body)); }
    catch (error) { console.error("password_login session error:", error instanceof Error ? error.message : String(error)); return reply(500, { error: "No se pudo iniciar la sesión." }); }
  }

  if (body.action === "list_users") {
    const rawToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!rawToken) return reply(401, { error: "Sesión requerida." });
    const tokenHash = await sha256(rawToken);
    const { data: session } = await db.from("app_sessions").select("user_id").eq("token_hash", tokenHash).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (!session) return reply(401, { error: "Sesión vencida o inválida." });
    const { data: actor } = await db.from("app_users").select("role,is_active").eq("id", session.user_id).single();
    if (!actor?.is_active || !["Administrador", "Gerencia", "Recursos Humanos"].includes(actor.role)) return reply(403, { error: "No tienes permiso para consultar el personal." });
    const { data: staff, error } = await db.from("app_users").select("id,username,display_name,role,is_active,pin_enabled").order("id");
    if (error) return reply(500, { error: "No se pudo cargar el personal." });
    return reply(200, { users: staff || [] });
  }

  if (body.action === "set_pin") {
    const rawToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!rawToken) return reply(401, { error: "Sesión requerida." });
    const tokenHash = await sha256(rawToken);
    const { data: session } = await db.from("app_sessions").select("user_id,expires_at").eq("token_hash", tokenHash).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (!session) return reply(401, { error: "Sesión vencida o inválida." });
    const { data: actor } = await db.from("app_users").select("id,role,is_active").eq("id", session.user_id).single();
    if (!actor?.is_active || !["Administrador", "Gerencia", "Recursos Humanos"].includes(actor.role)) return reply(403, { error: "No tienes permiso para administrar PIN." });
    const targetId = Number(body.user_id), pin = String(body.pin || "");
    if (!Number.isInteger(targetId) || !/^\d{4}$/.test(pin)) return reply(400, { error: "El PIN debe tener exactamente cuatro números." });
    const { data: existing } = await db.from("app_users").select("id,pin_hash").eq("pin_enabled", true).not("pin_hash", "is", null);
    for (const row of existing || []) if (row.id !== targetId && row.pin_hash && await verifyStoredSecret(pin, row.pin_hash)) return reply(409, { error: "Ese PIN ya está asignado a otra persona. Elige otro." });
    const { error } = await db.from("app_users").update({ pin_hash: await pbkdf2Hash(pin, 120000), pin_enabled: true, pin_failed_attempts: 0, pin_locked_until: null, pin_updated_at: new Date().toISOString() }).eq("id", targetId).eq("is_active", true);
    if (error) return reply(400, { error: "No se pudo guardar el PIN." });
    return reply(200, { success: true });
  }

  if (body.action !== "login") return reply(400, { error: "Acción no válida." });
  const pin = String(body.pin || "");
  if (!/^\d{4}$/.test(pin)) return reply(400, { error: "Introduce los cuatro números." });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipHash = await sha256(ip), since = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const { count } = await db.from("app_pin_login_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("attempted_at", since);
  if ((count || 0) >= 8) return reply(429, { error: "Demasiados intentos. Espera cinco minutos o solicita ayuda a gerencia." });
  const { data: users, error } = await db.from("app_users").select("id,username,display_name,role,pin_hash,pin_locked_until,is_active,pin_enabled").eq("is_active", true).eq("pin_enabled", true).not("pin_hash", "is", null);
  if (error) return reply(500, { error: "No se pudo validar el acceso." });
  if (!users || users.length === 0) return reply(409, { error: "Todavía no hay PIN configurados. Entra con tu usuario y contraseña de administrador y asígnalos en Usuarios y permisos." });
  let matched: any = null;
  for (const user of users || []) {
    if (user.pin_locked_until && new Date(user.pin_locked_until).getTime() > Date.now()) continue;
    if (await verifyStoredSecret(pin, user.pin_hash)) { matched = user; break; }
  }
  const { error: attemptError } = await db.from("app_pin_login_attempts").insert({ ip_hash: ipHash, successful: !!matched });
  if (attemptError) console.error("PIN attempt log insert error:", attemptError.message);
  if (!matched) return reply(401, { error: "PIN incorrecto o no habilitado." });
  try {
    const result = await issueSession(db, matched, req, body);
    await db.from("app_users").update({ pin_failed_attempts: 0, pin_locked_until: null }).eq("id", matched.id);
    return reply(200, result);
  } catch (error) { console.error("PIN session error:", error instanceof Error ? error.message : String(error)); return reply(500, { error: "No se pudo iniciar la sesión." }); }
  } catch (error) {
    console.error("staff-pin-auth unhandled error:", error instanceof Error ? error.message : String(error), error instanceof Error ? error.stack : "");
    return reply(500, { error: "Error interno del acceso. Inténtalo nuevamente." });
  }
});
