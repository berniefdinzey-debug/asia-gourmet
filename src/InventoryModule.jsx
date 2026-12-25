import React, { useEffect, useMemo, useState } from "react";
import { callInventoryOperation } from "./staffAuth.js";

const units = ["unidad","libra","kg","gramo","litro","ml","galón","paquete","caja","botella","lata","funda"];
const blankItem = { name:"", sku:"", category:"", description:"", unit:"unidad", purchase_unit:"unidad", conversion_factor:"1", initial_stock:"0", purchase_price:"0", sale_price:"0", minimum_stock:"0", supplier:"", notes:"" };
const blankMove = { item_id:"", type:"PURCHASE", quantity:"", unit:"unidad", conversion_factor:"1", unit_cost:"0", reference:"", reason:"", notes:"" };
const money = n => "RD$ " + Number(n || 0).toLocaleString("es-DO",{minimumFractionDigits:2,maximumFractionDigits:2});
const dateText = value => value ? new Date(value).toLocaleString("es-DO") : "—";

export default function InventoryModule({ authUser, page, onNotice, menuItems = [] }) {
  const [tab,setTab] = useState(page === "Entradas y salidas" ? "movements" : page === "Alertas de stock" ? "alerts" : "items");
  const [items,setItems] = useState([]);
  const [movements,setMovements] = useState([]);
  const [damages,setDamages] = useState([]);
  const [menuLinks,setMenuLinks] = useState([]);
  const [linkSelection,setLinkSelection] = useState({});
  const [report,setReport] = useState({});
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [form,setForm] = useState(blankItem);
  const [editing,setEditing] = useState(null);
  const [move,setMove] = useState(blankMove);
  const [from,setFrom] = useState("");
  const [to,setTo] = useState("");
  const [search,setSearch] = useState("");
  const canManage = ["Administrador","Gerencia"].includes(authUser?.role);

  useEffect(()=>{setTab(page === "Entradas y salidas" ? "movements" : page === "Alertas de stock" ? "alerts" : "items");},[page]);
  async function refresh(){
    setLoading(true);
    try {
      const data = await callInventoryOperation(authUser.token,{action:"list"});
      setItems(data.items || []); setMovements(data.movements || []); setDamages(data.damages || []); setMenuLinks(data.menu_links || []); setReport(data.report || {});
    } catch(error) { onNotice?.(error.message || "No se pudo cargar el inventario."); }
    finally { setLoading(false); }
  }
  useEffect(()=>{if(authUser?.token) refresh();},[authUser?.token]);
  const activeItems = useMemo(()=>items.filter(x=>x.active && !x.deleted_at),[items]);
  const lowItems = useMemo(()=>activeItems.filter(x=>Number(x.current_stock)<=Number(x.minimum_stock)),[activeItems]);
  const filteredHistory = useMemo(()=>movements.filter(m=>{
    const date = new Date(m.created_at);
    return (!from || date >= new Date(from+"T00:00:00")) && (!to || date <= new Date(to+"T23:59:59")) &&
      (String(m.item_name||"")+" "+String(m.reference||"")+" "+String(m.movement_reason||"")+" "+String(m.recorded_by||"")).toLowerCase().includes(search.toLowerCase());
  }),[movements,from,to,search]);
  const filteredDamages = useMemo(()=>damages.filter(d=>{
    const date = new Date(d.created_at);
    return (!from || date >= new Date(from+"T00:00:00")) && (!to || date <= new Date(to+"T23:59:59")) &&
      (String(d.item_name||"")+" "+String(d.reason||"")+" "+String(d.responsible||"")).toLowerCase().includes(search.toLowerCase());
  }),[damages,from,to,search]);

  async function saveItem(e){
    e.preventDefault(); setSaving(true);
    try {
      const item = {...form, id:editing || undefined};
      const result = await callInventoryOperation(authUser.token,{action:"save_item",item});
      setForm(blankItem); setEditing(null); await refresh();
      onNotice?.(editing ? "Mercancía actualizada." : "Mercancía registrada con su existencia inicial y movimiento auditado.");
    } catch(error) { onNotice?.(error.message || "No se pudo guardar la mercancía."); }
    finally { setSaving(false); }
  }
  function editItem(item){
    setEditing(item.id);
    setForm({...blankItem,...item,conversion_factor:String(item.conversion_factor||1),purchase_price:String(item.purchase_price||0),sale_price:String(item.sale_price||0),minimum_stock:String(item.minimum_stock||0),initial_stock:"0"});
    setTab("items");
  }
  async function archiveItem(item){
    if(!window.confirm("¿Dar de baja esta mercancía? El historial se conservará y no se borrará físicamente.")) return;
    try { await callInventoryOperation(authUser.token,{action:"archive_item",item_id:item.id}); await refresh(); onNotice?.("Mercancía dada de baja; su historial permanece."); }
    catch(error) { onNotice?.(error.message || "No se pudo dar de baja."); }
  }
  async function saveMovement(e, damaged=false){
    e.preventDefault(); setSaving(true);
    try {
      const result = await callInventoryOperation(authUser.token,{action:damaged?"damage":"movement",movement:move});
      setMove(blankMove); await refresh();
      onNotice?.(damaged ? "Mercancía dañada registrada y descontada del inventario real." : "Movimiento registrado y existencia actualizada.");
    } catch(error) { onNotice?.(error.message || "No se pudo registrar el movimiento."); }
    finally { setSaving(false); }
  }
  async function saveMenuLink(product){
    const selected = linkSelection[String(product.id)] ?? menuLinks.find(x=>String(x.menu_product_id)===String(product.id))?.inventory_item_id ?? "";
    try {
      await callInventoryOperation(authUser.token,{action:"save_menu_link",menu_product_id:String(product.id),menu_product_name:product.name,inventory_item_id:selected ? Number(selected) : null});
      await refresh(); onNotice?.(selected ? "Bebida vinculada al inventario." : "Control de inventario retirado de esta bebida.");
    } catch(error) { onNotice?.(error.message || "No se pudo guardar el vínculo."); }
  }
  function changeMoveItem(id){
    const item = activeItems.find(x=>String(x.id)===String(id));
    setMove(old=>({...old,item_id:id,unit:item?.purchase_unit||item?.unit||"unidad",conversion_factor:String(item?.conversion_factor||1),unit_cost:String(item?.purchase_price||0)}));
  }
  const tabButton = (id,label) => <button type="button" className={tab===id?"primary":"secondary"} onClick={()=>setTab(id)}>{label}</button>;
  const itemOptions = activeItems.map(i=><option key={i.id} value={i.id}>{i.name} · {Number(i.current_stock).toLocaleString("es-DO")} {i.unit}</option>);

  return <section className="panel inventory-module">
    <div className="panel-head"><div><span className="tag">ALMACÉN · CONTROL DE EXISTENCIAS</span><h2>Inventario de mercancías</h2><p>Registro de productos, costos, precios de venta, conversiones, movimientos, bajas y mercancía dañada.</p></div><button type="button" className="secondary" onClick={refresh}>Actualizar</button></div>
    <div className="inventory-preview-note"><b>Inventario de operación.</b> Los artículos, existencias y movimientos se guardan en la base de datos compartida de ASIA GOURMET. Registra únicamente cantidades físicas verificadas; los registros históricos no operativos permanecen separados y no se mezclan con el inventario actual.</div>
    <div className="inventory-metrics">
      <article><small>Mercancías activas</small><strong>{report.active_items||0}</strong></article>
      <article><small>Productos en mínimo</small><strong>{report.low_stock||0}</strong></article>
      <article><small>Valor al costo</small><strong>{money(report.stock_cost_value)}</strong></article>
      <article><small>Valor potencial de venta</small><strong>{money(report.stock_sale_value)}</strong></article>
      <article><small>Costo de mercancía dañada</small><strong>{money(report.damaged_cost)}</strong></article>
    </div>
    <nav className="inventory-tabs">{tabButton("items","Mercancías")}{tabButton("links","Vincular bebidas")}{tabButton("movements","Entradas y salidas")}{tabButton("damages","Mercancía dañada")}{tabButton("alerts","Stock bajo")}</nav>
    {loading ? <p>Cargando información de Supabase…</p> : <>
      {tab==="items" && <div className="inventory-workspace">
        {canManage&&<form className="inventory-form" onSubmit={saveItem}>
          <h3>{editing ? "Editar mercancía" : "Registrar nueva mercancía"}</h3>
          <label>Nombre del producto<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ej. Arroz jazmín"/></label>
          <label>Código / SKU<input value={form.sku||""} onChange={e=>setForm({...form,sku:e.target.value})} placeholder="Código interno opcional"/></label>
          <label>Categoría<input value={form.category||""} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Bebidas, carnes, vegetales…"/></label>
          <label>Descripción<textarea value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})}/></label>
          <div className="inventory-form-grid">
            <label>Unidad base de existencia<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>{units.map(u=><option key={u}>{u}</option>)}</select></label>
            <label>Unidad de compra<select value={form.purchase_unit} onChange={e=>setForm({...form,purchase_unit:e.target.value})}>{units.map(u=><option key={u}>{u}</option>)}</select></label>
            <label>Conversión a unidad base<input type="number" min="0.0001" step="0.0001" required value={form.conversion_factor} onChange={e=>setForm({...form,conversion_factor:e.target.value})}/><small>Ej.: 1 caja = 24 unidades → escribe 24.</small></label>
            {!editing && <label>Existencia inicial (unidad de compra)<input type="number" min="0" step="0.001" value={form.initial_stock} onChange={e=>setForm({...form,initial_stock:e.target.value})}/></label>}
            <label>Precio de compra por unidad de compra<input type="number" min="0" step="0.01" value={form.purchase_price} onChange={e=>setForm({...form,purchase_price:e.target.value})}/></label>
            <label>Precio de venta por unidad base<input type="number" min="0" step="0.01" value={form.sale_price} onChange={e=>setForm({...form,sale_price:e.target.value})}/></label>
            <label>Stock mínimo (unidad base)<input type="number" min="0" step="0.001" value={form.minimum_stock} onChange={e=>setForm({...form,minimum_stock:e.target.value})}/></label>
            <label>Proveedor<input value={form.supplier||""} onChange={e=>setForm({...form,supplier:e.target.value})}/></label>
          </div>
          <label>Observaciones<textarea value={form.notes||""} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
          <div className="inventory-actions"><button className="primary" disabled={saving}>{saving?"Guardando…":editing?"Guardar cambios":"Registrar mercancía"}</button>{editing&&<button type="button" className="secondary" onClick={()=>{setEditing(null);setForm(blankItem);}}>Cancelar edición</button>}</div>
        </form>}
        <div className="inventory-list"><div className="module-toolbar"><h3>Mercancías registradas ({activeItems.length})</h3><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar mercancía…"/></div>
          {activeItems.filter(i=>(i.name+" "+(i.sku||"")+" "+(i.category||"")).toLowerCase().includes(search.toLowerCase())).map(i=><article className="inventory-item-card" key={i.id}><div><b>{i.name}</b><small>{i.sku||"Sin código"} · {i.category||"Sin categoría"} · {i.supplier||"Sin proveedor"}</small><span>Existencia: <strong>{Number(i.current_stock).toLocaleString("es-DO")} {i.unit}</strong> · Mínimo: {Number(i.minimum_stock).toLocaleString("es-DO")} {i.unit}</span><span>Compra: {money(i.purchase_price)} / {i.purchase_unit||i.unit} · Venta: {money(i.sale_price)} / {i.unit}</span></div>{canManage&&<div className="inventory-actions"><button type="button" className="secondary" onClick={()=>editItem(i)}>Editar</button><button type="button" onClick={()=>archiveItem(i)}>Dar de baja</button></div>}</article>)}
          {!activeItems.length&&<div className="module-empty"><b>No hay mercancías registradas</b><span>Agrega el primer producto en el formulario.</span></div>}
        </div>
      </div>}
      {tab==="links" && <div className="inventory-list"><h3>Vincular bebidas del menú con sus existencias</h3><p>Solo se controlan las bebidas vendidas por unidad. El vínculo permite identificar qué existencia corresponde a cada bebida en el punto de venta.</p>{menuItems.filter(p=>p.menu==="Carta Principal" && ["Cervezas y bebidas","Jugos, Agua y Sodas"].includes(p.category)).map(product=>{const saved=menuLinks.find(x=>String(x.menu_product_id)===String(product.id));const selected=linkSelection[String(product.id)] ?? saved?.inventory_item_id ?? "";return <article className="inventory-item-card" key={product.id}><div><b>{product.name}</b><small>{product.category} · {product.price==null?"Sin precio":"RD$ "+Number(product.price).toLocaleString("es-DO")}</small><label>Artículo de inventario<select value={selected} onChange={e=>setLinkSelection(old=>({...old,[String(product.id)]:e.target.value}))}><option value="">No controlar existencia</option>{activeItems.map(item=><option key={item.id} value={item.id}>{item.name} · {Number(item.current_stock).toLocaleString("es-DO")} {item.unit}</option>)}</select></label></div><button type="button" className="primary" onClick={()=>saveMenuLink(product)}>Guardar vínculo</button></article>;})}{!menuItems.some(p=>p.menu==="Carta Principal" && ["Cervezas y bebidas","Jugos, Agua y Sodas"].includes(p.category))&&<p className="module-empty">No se encontraron bebidas en la carta principal.</p>}</div>}
      {tab==="movements" && <div className="inventory-history">
        <form className="inventory-form inventory-movement-form" onSubmit={e=>saveMovement(e,false)}><h3>Registrar entrada, salida o ajuste</h3>
          <label>Mercancía<select required value={move.item_id} onChange={e=>changeMoveItem(e.target.value)}><option value="">Selecciona un producto</option>{itemOptions}</select></label>
          <div className="inventory-form-grid"><label>Tipo de movimiento<select value={move.type} onChange={e=>setMove({...move,type:e.target.value})}><option value="PURCHASE">Entrada / compra</option><option value="SALE">Salida / consumo</option><option value="ADJUSTMENT_IN">Ajuste positivo</option><option value="ADJUSTMENT_OUT">Ajuste negativo</option></select></label><label>Cantidad<input required type="number" min="0.001" step="0.001" value={move.quantity} onChange={e=>setMove({...move,quantity:e.target.value})}/></label><label>Unidad<select value={move.unit} onChange={e=>setMove({...move,unit:e.target.value})}>{units.map(u=><option key={u}>{u}</option>)}</select></label><label>Equivalencia a unidad base<input required type="number" min="0.0001" step="0.0001" value={move.conversion_factor} onChange={e=>setMove({...move,conversion_factor:e.target.value})}/></label><label>Costo por unidad seleccionada<input type="number" min="0" step="0.01" value={move.unit_cost} onChange={e=>setMove({...move,unit_cost:e.target.value})}/></label><label>Referencia / factura<input value={move.reference} onChange={e=>setMove({...move,reference:e.target.value})}/></label></div>
          <label>Motivo / observaciones<textarea value={move.notes} onChange={e=>setMove({...move,notes:e.target.value})}/></label><button className="primary" disabled={saving}>{saving?"Guardando…":"Guardar movimiento"}</button>
        </form>
        <div className="module-toolbar"><h3>Historial de movimientos</h3><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar producto, referencia…"/></div>
        <div className="inventory-date-filter"><label>Desde<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Hasta<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>
        <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>Fecha</th><th>Mercancía</th><th>Movimiento</th><th>Cantidad base</th><th>Costo</th><th>Referencia / motivo</th><th>Responsable</th></tr></thead><tbody>{filteredHistory.map(m=><tr key={m.id}><td>{dateText(m.created_at)}</td><td>{m.item_name}</td><td>{m.movement_type}</td><td>{Number(m.source_quantity ?? m.quantity).toLocaleString("es-DO")} {m.source_unit||""}</td><td>{money(m.unit_cost)}</td><td>{m.reference||m.movement_reason||m.notes||"—"}</td><td>{m.recorded_by_name||m.recorded_by||"—"}</td></tr>)}</tbody></table></div>
        {!filteredHistory.length&&<p className="module-empty">No hay movimientos en el periodo seleccionado.</p>}
      </div>}
      {tab==="damages" && <div className="inventory-history">
        <form className="inventory-form inventory-movement-form" onSubmit={e=>saveMovement(e,true)}><h3>Registrar mercancía dañada</h3><label>Mercancía<select required value={move.item_id} onChange={e=>changeMoveItem(e.target.value)}><option value="">Selecciona un producto</option>{itemOptions}</select></label>
          <div className="inventory-form-grid"><label>Cantidad dañada<input required type="number" min="0.001" step="0.001" value={move.quantity} onChange={e=>setMove({...move,quantity:e.target.value})}/></label><label>Unidad<select value={move.unit} onChange={e=>setMove({...move,unit:e.target.value})}>{units.map(u=><option key={u}>{u}</option>)}</select></label><label>Equivalencia a unidad base<input required type="number" min="0.0001" step="0.0001" value={move.conversion_factor} onChange={e=>setMove({...move,conversion_factor:e.target.value})}/></label><label>Costo por unidad base<input type="number" min="0" step="0.01" value={move.unit_cost} onChange={e=>setMove({...move,unit_cost:e.target.value})}/></label><label>Motivo<input required value={move.reason} onChange={e=>setMove({...move,reason:e.target.value})} placeholder="Vencido, golpeado, derrame…"/></label><label>Referencia<input value={move.reference} onChange={e=>setMove({...move,reference:e.target.value})}/></label></div><label>Observaciones<textarea value={move.notes} onChange={e=>setMove({...move,notes:e.target.value})}/></label><button className="primary" disabled={saving}>{saving?"Guardando…":"Registrar daño y descontar existencia"}</button>
        </form>
        <div className="module-toolbar"><h3>Registro de mercancía dañada</h3><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar producto o motivo…"/></div><div className="inventory-date-filter"><label>Desde<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Hasta<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>
        <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>Fecha</th><th>Mercancía</th><th>Cantidad</th><th>Motivo</th><th>Costo perdido</th><th>Responsable</th><th>Observaciones</th></tr></thead><tbody>{filteredDamages.map(d=><tr key={d.id}><td>{dateText(d.created_at)}</td><td>{d.item_name}</td><td>{Number(d.quantity).toLocaleString("es-DO")} {d.unit}</td><td>{d.reason}</td><td>{money(d.total_cost)}</td><td>{d.responsible||"—"}</td><td>{d.notes||"—"}</td></tr>)}</tbody></table></div>
        {!filteredDamages.length&&<p className="module-empty">Todavía no hay mercancía dañada registrada.</p>}
      </div>}
      {tab==="alerts" && <div className="inventory-list"><h3>Productos en el mínimo o por debajo del mínimo</h3>{lowItems.map(i=><article className="inventory-item-card inventory-low" key={i.id}><div><b>{i.name}</b><small>Existencia: {Number(i.current_stock).toLocaleString("es-DO")} {i.unit} · Mínimo: {Number(i.minimum_stock).toLocaleString("es-DO")} {i.unit}</small></div><strong>Reponer</strong></article>)}{!lowItems.length&&<p className="module-empty">No hay alertas de stock bajo.</p>}</div>}
    </>}
  </section>;
}
