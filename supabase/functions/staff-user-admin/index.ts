import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import bcrypt from "npm:bcryptjs@2.4.3";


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


Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Método no permitido." });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (!url || !keys.default) return reply(500, { error: "Servicio no configurado." });
    const db = createClient(url, keys.default, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json();
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return reply(401, { error: "Sesión requerida." });
    const tokenHash = await sha256(token);
    const { data: session } = await db.from("app_sessions").select("user_id").eq("token_hash", tokenHash).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (!session) return reply(401, { error: "Sesión vencida o inválida." });
    const { data: actor } = await db.from("app_users").select("role,is_active").eq("id", session.user_id).single();
    if (!actor?.is_active || !["Administrador", "Gerencia"].includes(actor.role)) return reply(403, { error: "Solo Administrador o Gerencia pueden registrar usuarios." });

    const displayName = String(body.display_name || "").trim().replace(/\s+/g, " ").slice(0, 120);
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "").trim();
    const pin = String(body.pin || "");
    const roles = ["Administrador", "Gerencia", "Caja", "Cocina", "Camarero", "HOST / Anfitrión", "Contabilidad", "Almacén", "Limpieza", "Delivery"];
    if (displayName.length < 2) return reply(400, { error: "Escribe el nombre del empleado." });
    if (!/^[a-z0-9._-]{3,40}$/.test(username)) return reply(400, { error: "Usuario inválido: usa entre 3 y 40 letras, números, puntos, guiones o guion bajo." });
    if (password.length < 8 || password.length > 128) return reply(400, { error: "La contraseña provisional debe tener al menos 8 caracteres." });
    if (!roles.includes(role)) return reply(400, { error: "Selecciona una función válida." });
    if (!/^\d{4}$/.test(pin)) return reply(400, { error: "El PIN debe tener exactamente cuatro números." });
    if (actor.role !== "Administrador" && ["Administrador", "Gerencia"].includes(role)) return reply(403, { error: "Solo el Administrador puede crear cuentas de Administrador o Gerencia." });

    const { data: duplicate } = await db.from("app_users").select("id").ilike("username", username).maybeSingle();
    if (duplicate) return reply(409, { error: "Ese nombre de usuario ya está ocupado." });
    const { data: pinRows } = await db.from("app_users").select("id,pin_hash").eq("pin_enabled", true).not("pin_hash", "is", null);
    for (const row of pinRows || []) if (row.pin_hash && await verifyStoredSecret(pin, row.pin_hash)) return reply(409, { error: "Ese PIN ya está asignado a otra persona." });

    
    const { data: user, error } = await db.from("app_users").insert({
      username, display_name: displayName, role, password_hash: await pbkdf2Hash(password, 310000),
      must_change_password: false, is_active: true, pin_hash: await pbkdf2Hash(pin, 120000),
      pin_enabled: true, pin_failed_attempts: 0, pin_locked_until: null, pin_updated_at: new Date().toISOString()
    }).select("id,username,display_name,role,is_active,pin_enabled").single();
    if (error) {
      console.error("staff user creation failed:", error.message);
      return reply(400, { error: "No se pudo crear el usuario. Verifica que el usuario no esté repetido." });
    }
    return reply(201, { success: true, user });
  } catch (error) {
    console.error("staff-user-admin error:", error instanceof Error ? error.message : String(error));
    return reply(500, { error: "No se pudo completar el registro." });
  }
});
