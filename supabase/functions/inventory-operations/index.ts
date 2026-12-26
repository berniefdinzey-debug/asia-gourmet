import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json" };
const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: cors });
async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (req: Request) => {
  try {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "Método no permitido." });
  const url = Deno.env.get("SUPABASE_URL")!;
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const serviceKey = secretKeys.default;
  if (!url || !serviceKey) return reply(500, { error: "Servicio no configurado." });
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  let body: Record<string, any>;
  try { body = await req.json(); } catch { return reply(400, { error: "Solicitud inválida." }); }
  const authHeader = req.headers.get("Authorization") || ""; const token = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : authHeader.trim();
  if (!token) return reply(401, { error: "Sesión requerida." });
  const tokenHash = await sha256(token);
  const { data: session } = await db.from("app_sessions").select("user_id").eq("token_hash", tokenHash).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!session) return reply(401, { error: "Sesión vencida o inválida." });
  const { data: actor } = await db.from("app_users").select("id,username,display_name,role,is_active").eq("id", session.user_id).single();
  if (!actor?.is_active) return reply(403, { error: "Usuario inactivo." });
  const role = actor.role;
  const manager = ["Administrador", "Gerencia"].includes(role);
  const warehouse = ["Administrador", "Gerencia", "Almacén"].includes(role);
  if (!warehouse) return reply(403, { error: "No tienes permiso para consultar el inventario." });

  if (body.action === "list") {
    const [itemsRes, movesRes, damageRes, linksRes] = await Promise.all([
      db.from("inventory_items").select("*").eq("is_demo", false).order("name"),
      db.from("stock_movements").select("*").eq("is_demo", false).order("created_at", { ascending: false }).limit(500),
      db.from("inventory_damaged_goods").select("*").eq("is_demo", false).order("created_at", { ascending: false }).limit(500),
      db.from("inventory_menu_links").select("*").eq("is_demo", false).eq("active", true).order("menu_product_name")
    ]);
    if (itemsRes.error || movesRes.error || damageRes.error || linksRes.error) {
      console.error("[inventory-operations] list query failed", {
        items: itemsRes.error?.message,
        movements: movesRes.error?.message,
        damaged: damageRes.error?.message,
        menuLinks: linksRes.error?.message
      });
      return reply(500, { error: "No se pudo cargar el inventario. Revisa la conexión y los permisos de las tablas." });
    }
    const itemMap = new Map((itemsRes.data || []).map((item: any) => [item.id, item.name]));
    const movements = (movesRes.data || []).map((m: any) => ({ ...m, item_name: itemMap.get(m.inventory_item_id) || "Mercancía" }));
    const damages = (damageRes.data || []).map((d: any) => ({ ...d, item_name: itemMap.get(d.inventory_item_id) || "Mercancía" }));
    const active = (itemsRes.data || []).filter((i: any) => i.active && !i.deleted_at);
    const report = {
      active_items: active.length,
      low_stock: active.filter((i: any) => Number(i.current_stock) <= Number(i.minimum_stock)).length,
      stock_cost_value: active.reduce((s: number, i: any) => s + Number(i.current_stock) * (Number(i.purchase_price || 0) / Number(i.conversion_factor || 1)), 0),
      stock_sale_value: active.reduce((s: number, i: any) => s + Number(i.current_stock) * Number(i.sale_price || 0), 0),
      damaged_cost: damages.reduce((s: number, d: any) => s + Number(d.total_cost || 0), 0)
    };
    return reply(200, { items: itemsRes.data || [], movements, damages, menu_links: linksRes.data || [], report, demo_only: false });
  }

  if (body.action === "save_item") {
    if (!manager) return reply(403, { error: "Solo Administración o Gerencia puede registrar o editar mercancía." });
    const item = body.item || {};
    const name = String(item.name || "").trim().slice(0, 140);
    const unit = String(item.unit || "").trim().slice(0, 30);
    const purchaseUnit = String(item.purchase_unit || unit).trim().slice(0, 30);
    const factor = Number(item.conversion_factor || 1);
    const purchasePrice = Number(item.purchase_price || 0);
    const salePrice = Number(item.sale_price || 0);
    const minimum = Number(item.minimum_stock || 0);
    if (name.length < 2 || !unit || !Number.isFinite(factor) || factor <= 0 || ![purchasePrice,salePrice,minimum].every(Number.isFinite) || purchasePrice < 0 || salePrice < 0 || minimum < 0) return reply(400, { error: "Revisa el nombre, unidades, conversión y precios." });
    const payload = {
      name, category: String(item.category || "General").trim().slice(0,80), description: String(item.description || "").trim().slice(0,500),
      unit, purchase_unit: purchaseUnit, conversion_factor: factor, purchase_price: purchasePrice, sale_price: salePrice,
      supplier: String(item.supplier || "").trim().slice(0,140), sku: String(item.sku || "").trim().slice(0,60) || null,
      minimum_stock: minimum, track_inventory: true, active: item.active !== false, notes: String(item.notes || "").trim().slice(0,1000), updated_by: actor.id
    };
    const itemId = Number(item.id) || null;
    let saved: any, error: any;
    if (itemId) {
      const result = await db.from("inventory_items").update(payload).eq("id", itemId).eq("is_demo", false).select("*").maybeSingle();
      saved = result.data; error = result.error;
      if (!error && !saved) return reply(404, { error: "Mercancía real no encontrada." });
    } else {
      const result = await db.from("inventory_items").insert({ ...payload, current_stock: 0, is_demo: false, created_by: actor.id }).select("*").single();
      saved = result.data; error = result.error;
    }
    if (error) return reply(400, { error: error.code === "23505" ? "Ya existe una mercancía con ese código." : "No se pudo guardar la mercancía." });
    if (!itemId && Number(item.initial_stock) > 0) {
      const init = await db.rpc("apply_inventory_movement", { p_item_id: saved.id, p_movement_type: "PURCHASE", p_quantity: Number(item.initial_stock), p_unit_cost: purchasePrice, p_reference: "INVENTARIO-INICIAL", p_notes: "Existencia inicial real", p_recorded_by: actor.id, p_is_demo: false, p_source_unit: purchaseUnit, p_conversion_factor: factor, p_reason: "Existencia inicial", p_responsible: actor.display_name });
      if (init.error) { await db.from("inventory_items").delete().eq("id", saved.id).eq("is_demo", false); return reply(400, { error: init.error.message || "No se pudo registrar la existencia inicial." }); }
      const { data: refreshed } = await db.from("inventory_items").select("*").eq("id", saved.id).single();
      saved = refreshed || saved;
    }
    return reply(200, { item: saved });
  }

  if (body.action === "save_menu_link") {
    if (!manager) return reply(403, { error: "Solo Administración o Gerencia puede vincular bebidas." });
    const menuProductId = String(body.menu_product_id || "").trim().slice(0,80);
    const menuProductName = String(body.menu_product_name || "").trim().slice(0,160);
    const inventoryItemId = Number(body.inventory_item_id) || null;
    if (!menuProductId || !menuProductName) return reply(400, { error: "Bebida del menú inválida." });
    if (!inventoryItemId) {
      const { error } = await db.from("inventory_menu_links").update({ active:false, updated_by:actor.id, updated_at:new Date().toISOString() }).eq("menu_product_id",menuProductId).eq("is_demo",false);
      if (error) return reply(500, { error:"No se pudo retirar el vínculo." });
      return reply(200, { success:true, unlinked:true });
    }
    const { data:item } = await db.from("inventory_items").select("id").eq("id",inventoryItemId).eq("is_demo",false).eq("active",true).is("deleted_at",null).maybeSingle();
    if (!item) return reply(404, { error:"Selecciona una mercancía activa del inventario real." });
    const { error } = await db.from("inventory_menu_links").upsert({ menu_product_id:menuProductId, menu_product_name:menuProductName, inventory_item_id:inventoryItemId, is_demo:false, active:true, updated_by:actor.id }, { onConflict:"menu_product_id,is_demo" });
    if (error) return reply(500, { error:"No se pudo guardar el vínculo de la bebida." });
    return reply(200, { success:true });
  }

  if (body.action === "movement" || body.action === "damage") {
    if (!warehouse) return reply(403, { error: "No tienes permiso para registrar movimientos." });
    const m = body.movement || {};
    const type = body.action === "damage" ? "LOSS" : String(m.type || "");
    const quantity = Number(m.quantity), factor = Number(m.conversion_factor || 1), cost = Number(m.unit_cost || 0);
    const itemId = Number(m.item_id);
    if (!Number.isInteger(itemId) || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(factor) || factor <= 0 || !Number.isFinite(cost) || cost < 0) return reply(400, { error: "Cantidad, unidad o costo inválido." });
    if (body.action === "damage" && String(m.reason || "").trim().length < 3) return reply(400, { error: "Indica el motivo de la mercancía dañada." });
    const { data: item } = await db.from("inventory_items").select("id,unit,purchase_unit,purchase_price").eq("id", itemId).eq("is_demo", false).eq("active", true).is("deleted_at", null).maybeSingle();
    if (!item) return reply(404, { error: "Mercancía real no encontrada o inactiva." });
    if (!["PURCHASE","SALE","LOSS","ADJUSTMENT_IN","ADJUSTMENT_OUT"].includes(type)) return reply(400, { error: "Tipo de movimiento inválido." });
    const result = await db.rpc("apply_inventory_movement", {
      p_item_id: itemId, p_movement_type: type, p_quantity: quantity, p_unit_cost: cost || Number(item.purchase_price || 0),
      p_reference: String(m.reference || "").trim().slice(0,100) || null, p_notes: String(m.notes || "").trim().slice(0,500) || null,
      p_recorded_by: actor.id, p_is_demo: false, p_source_unit: String(m.unit || item.purchase_unit || item.unit).slice(0,30),
      p_conversion_factor: factor, p_reason: String(m.reason || "").trim().slice(0,200) || null,
      p_responsible: actor.display_name
    });
    if (result.error) return reply(400, { error: result.error.message || "No se pudo registrar el movimiento." });
    return reply(200, { result: result.data });
  }

  if (body.action === "archive_item") {
    if (!manager) return reply(403, { error: "Solo Administración o Gerencia puede dar de baja mercancía." });
    const id = Number(body.item_id);
    if (!Number.isInteger(id)) return reply(400, { error: "Mercancía inválida." });
    const { data, error } = await db.from("inventory_items").update({ active: false, deleted_at: new Date().toISOString(), updated_by: actor.id }).eq("id", id).eq("is_demo", false).select("id").maybeSingle();
    if (error) return reply(500, { error: "No se pudo dar de baja la mercancía." });
    if (!data) return reply(404, { error: "Mercancía real no encontrada." });
    return reply(200, { success: true });
  }
  return reply(400, { error: "Operación de inventario no reconocida." });
  } catch (error) {
    console.error("[inventory-operations] unhandled error", error instanceof Error ? {
      name: error.name,
      message: error.message,
      stack: error.stack
    } : error);
    return reply(500, { error: "El servicio de inventario encontró un error interno. El administrador puede revisar el registro técnico." });
  }
});