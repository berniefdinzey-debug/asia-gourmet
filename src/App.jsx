import React, { useMemo, useState } from 'react';

const users = [
  ['admin01','Administrador','Control total de la demostración'],
  ['gerente01','Gerencia','Operación general y reportes'],
  ['rrhh01','Recursos Humanos','Personal, turnos y asistencia'],
  ['host01','HOST / Anfitrión','Recepción y asignación de mesas'],
  ['camarero01','Camarero','Mesas y órdenes asignadas'],
  ['cocina01','Cocina','Cola y estado de preparación'],
  ['caja01','Caja','Cuentas, cobros y cierres de caja'],
  ['almacen01','Almacén','Existencias y movimientos'],
  ['contabilidad01','Contabilidad','Ingresos, gastos y reportes'],
  ['limpieza01','Limpieza','Mesas pendientes y liberación'],
  ['delivery01','Delivery','Órdenes para entrega']
];
const initialTables = [
  {id:1,seats:2,status:'Disponible',guests:0,server:''},
  {id:2,seats:2,status:'Ocupada',guests:2,server:'camarero01'},
  {id:3,seats:4,status:'Disponible',guests:0,server:''},
  {id:4,seats:4,status:'Ocupada',guests:3,server:'camarero01'},
  {id:5,seats:6,status:'Pendiente de limpieza',guests:5,server:'camarero01'},
  {id:6,seats:2,status:'Disponible',guests:0,server:''},
  {id:7,seats:4,status:'Ocupada',guests:4,server:'camarero01'},
  {id:8,seats:4,status:'Disponible',guests:0,server:''},
  {id:9,seats:2,status:'En limpieza',guests:0,server:''},
  {id:10,seats:6,status:'Disponible',guests:0,server:''},
  {id:11,seats:4,status:'Ocupada',guests:3,server:'camarero01'},
  {id:12,seats:8,status:'Disponible',guests:0,server:''},
  {id:13,seats:2,status:'Disponible',guests:0,server:''},
  {id:14,seats:4,status:'Pendiente de limpieza',guests:4,server:'camarero01'},
  {id:15,seats:4,status:'Disponible',guests:0,server:''},
  {id:16,seats:6,status:'Ocupada',guests:5,server:'camarero01'},
  {id:17,seats:2,status:'Disponible',guests:0,server:''},
  {id:18,seats:4,status:'Disponible',guests:0,server:''},
  {id:19,seats:6,status:'Ocupada',guests:6,server:'camarero01'},
  {id:20,seats:8,status:'Disponible',guests:0,server:''}
];
const navByRole = {
 'Administrador':['Resumen','Usuarios y permisos','Mesas','Cuentas bancarias','Pedidos','Menú QR','Caja','Inventario','Recursos Humanos','Reportes'],
 'Gerencia':['Resumen','Mesas','Cuentas bancarias','Pedidos','Menú QR','Caja','Inventario','Personal','Reportes'],
 'Recursos Humanos':['Personal','Turnos','Asistencia'],
 'HOST / Anfitrión':['Mesas','Reservaciones','Lista de espera'],
 'Camarero':['Mis mesas','Nueva orden','Mis cuentas'],
 'Cocina':['Comandas','Preparación'],
 'Caja':['Cuentas pendientes','Cobros','Cuentas bancarias','Cierre de caja'],
 'Almacén':['Existencias','Entradas y salidas','Alertas de stock'],
 'Contabilidad':['Ingresos','Gastos','Reportes fiscales'],
 'Limpieza':['Mesas pendientes','En limpieza'],
 'Delivery':['Órdenes de entrega','Repartidores']
};
function Dashboard(){
 const [user,setUser]=useState(users[0][0]);
 const [page,setPage]=useState('Resumen');
 const [tables,setTables]=useState(initialTables);
 const [guests,setGuests]=useState(2);
 const [notice,setNotice]=useState('Paneles habilitados en modo de demostración: los registros se conservan solo durante esta sesión. Aún no hay conexión con la base de datos.');
 const [records,setRecords]=useState({
  'Pedidos':[
   {id:1,'Cliente':'María Rodríguez','Teléfono':'809-555-0101','Detalle del pedido':'2 ramen miso, 1 roll tempura','Estado':'En preparación'},
   {id:2,'Cliente':'Carlos Méndez','Teléfono':'829-555-0142','Detalle del pedido':'Arroz frito especial, pollo teriyaki','Estado':'Recibido'},
   {id:3,'Cliente':'Ana Pérez','Teléfono':'849-555-0188','Detalle del pedido':'Sushi variado y bebidas','Estado':'Listo para entregar'}],
  'Personal':[
   {id:1,'Nombre':'Laura Gómez','Puesto':'Gerente de turno','Teléfono':'809-555-1001','Estado':'Activo'},
   {id:2,'Nombre':'Pedro Castillo','Puesto':'Camarero','Teléfono':'809-555-1002','Estado':'Activo'},
   {id:3,'Nombre':'Sofía Ramírez','Puesto':'Cocina','Teléfono':'809-555-1003','Estado':'Activo'}],
  'Turnos':[
   {id:1,'Colaborador':'Laura Gómez','Fecha':'2026-12-20','Horario':'09:00–17:00','Estado':'Confirmado'},
   {id:2,'Colaborador':'Pedro Castillo','Fecha':'2026-12-20','Horario':'12:00–20:00','Estado':'En curso'},
   {id:3,'Colaborador':'Sofía Ramírez','Fecha':'2026-12-20','Horario':'14:00–22:00','Estado':'Programado'}],
  'Asistencia':[
   {id:1,'Colaborador':'Laura Gómez','Fecha':'2026-12-20','Hora':'08:54','Estado':'Presente'},
   {id:2,'Colaborador':'Pedro Castillo','Fecha':'2026-12-20','Hora':'11:57','Estado':'Presente'},
   {id:3,'Colaborador':'Sofía Ramírez','Fecha':'2026-12-20','Hora':'—','Estado':'Pendiente'}],
  'Reservaciones':[
   {id:1,'Nombre del cliente':'Daniela Torres','Teléfono':'809-555-2001','Fecha y hora':'2026-12-20 19:00','Personas':'4'},
   {id:2,'Nombre del cliente':'José Martínez','Teléfono':'829-555-2002','Fecha y hora':'2026-12-20 20:30','Personas':'2'}],
  'Lista de espera':[
   {id:1,'Nombre':'Rafael Núñez','Teléfono':'809-555-3001','Personas':'3','Hora de llegada':'19:15'},
   {id:2,'Nombre':'Camila Díaz','Teléfono':'829-555-3002','Personas':'5','Hora de llegada':'19:22'}],
  'Nueva orden':[
   {id:1,'Mesa':'Mesa 3','Camarero':'Pedro Castillo','Detalle de la orden':'2 bebidas, 1 sushi mixto','Estado':'Enviada a cocina'},
   {id:2,'Mesa':'Mesa 5','Camarero':'Marcos Ruiz','Detalle de la orden':'Pollo teriyaki, arroz jazmín','Estado':'Pendiente'}],
  'Mis cuentas':[
   {id:1,'Mesa':'Mesa 3','Cliente':'Daniela Torres','Total':'RD$ 1,850','Estado':'Abierta'},
   {id:2,'Mesa':'Mesa 5','Cliente':'Rafael Núñez','Total':'RD$ 2,450','Estado':'Pendiente de pago'}],
  'Comandas':[
   {id:1,'Número de orden':'AG-1042','Mesa':'Mesa 3','Detalle':'2 ramen miso · 1 roll tempura','Prioridad':'Normal'},
   {id:2,'Número de orden':'AG-1043','Mesa':'Mesa 5','Detalle':'Pollo teriyaki · arroz jazmín','Prioridad':'Alta'}],
  'Preparación':[
   {id:1,'Número de orden':'AG-1042','Plato':'Ramen miso','Responsable':'Sofía Ramírez','Estado':'En preparación'},
   {id:2,'Número de orden':'AG-1043','Plato':'Pollo teriyaki','Responsable':'Luis Pérez','Estado':'Pendiente'}],
  'Cuentas pendientes':[
   {id:1,'Mesa / orden':'Mesa 3 / AG-1042','Cliente':'Daniela Torres','Monto':'RD$ 1,850','Estado':'Pendiente'},
   {id:2,'Mesa / orden':'Mesa 5 / AG-1043','Cliente':'Rafael Núñez','Monto':'RD$ 2,450','Estado':'Pendiente'}],
  'Cobros':[
   {id:1,'Referencia':'REC-0081','Cliente':'María Rodríguez','Monto':'RD$ 1,250','Método de pago':'Tarjeta'},
   {id:2,'Referencia':'REC-0082','Cliente':'Carlos Méndez','Monto':'RD$ 980','Método de pago':'Efectivo'}],
  'Cierre de caja':[
   {id:1,'Responsable':'Laura Gómez','Fecha':'2026-12-19','Efectivo contado':'RD$ 18,450','Observación':'Cierre de ejemplo revisado'}],
  'Existencias':[
   {id:1,'Producto':'Arroz jazmín','Categoría':'Alimentos','Cantidad':'35','Unidad':'kg'},
   {id:2,'Producto':'Salmón','Categoría':'Pescados','Cantidad':'12','Unidad':'kg'},
   {id:3,'Producto':'Salsa de soya','Categoría':'Condimentos','Cantidad':'18','Unidad':'botellas'}],
  'Entradas y salidas':[
   {id:1,'Producto':'Arroz jazmín','Tipo de movimiento':'Entrada','Cantidad':'20','Referencia':'COMP-102'},
   {id:2,'Producto':'Salmón','Tipo de movimiento':'Salida','Cantidad':'4','Referencia':'COCINA-044'}],
  'Alertas de stock':[
   {id:1,'Producto':'Salmón','Existencia actual':'12 kg','Mínimo requerido':'15 kg','Responsable':'Almacén'},
   {id:2,'Producto':'Jengibre','Existencia actual':'2 kg','Mínimo requerido':'5 kg','Responsable':'Almacén'}],
  'Ingresos':[
   {id:1,'Concepto':'Ventas en salón','Fecha':'2026-12-20','Monto':'RD$ 24,850','Referencia':'CORTE-020'},
   {id:2,'Concepto':'Pedidos para recoger','Fecha':'2026-12-20','Monto':'RD$ 6,400','Referencia':'PICKUP-012'}],
  'Gastos':[
   {id:1,'Concepto':'Compra de vegetales','Proveedor':'Mercado Central','Monto':'RD$ 3,250','Fecha':'2026-12-20'},
   {id:2,'Concepto':'Suministros de limpieza','Proveedor':'Distribuidora ABC','Monto':'RD$ 1,850','Fecha':'2026-12-19'}],
  'Reportes':[
   {id:1,'Nombre del reporte':'Resumen diario de ventas','Desde':'2026-12-20','Hasta':'2026-12-20','Responsable':'Gerencia'},
   {id:2,'Nombre del reporte':'Consumo de inventario','Desde':'2026-12-01','Hasta':'2026-12-20','Responsable':'Almacén'}],
  'Reportes fiscales':[
   {id:1,'Tipo de reporte':'Resumen de ITBIS (demo)','Periodo':'Diciembre 2026','Fecha':'2026-12-20','Observación':'Datos ilustrativos, no fiscales'}],
  'Órdenes de entrega':[
   {id:1,'Número de orden':'DEL-021','Cliente':'Andrea Santos','Dirección':'Piantini, Santo Domingo','Estado':'En ruta'},
   {id:2,'Número de orden':'DEL-022','Cliente':'Miguel Rojas','Dirección':'Naco, Santo Domingo','Estado':'Pendiente'}],
  'Repartidores':[
   {id:1,'Nombre':'Kevin Morales','Teléfono':'809-555-4001','Zona':'Piantini / Naco','Estado':'Disponible'},
   {id:2,'Nombre':'Andrés Peña','Teléfono':'829-555-4002','Zona':'Bella Vista','Estado':'En ruta'}]
 });
 const [filter,setFilter]=useState('');
 const [bankAccounts,setBankAccounts]=useState([{id:1,bank:'Banco Popular',holder:'Asia Gourmet',account:'000-000000-0',type:'Ahorro',currency:'DOP',active:true},{id:2,bank:'Banreservas',holder:'Asia Gourmet',account:'000-000000-0',type:'Corriente',currency:'DOP',active:true}]);
 const [accountForm,setAccountForm]=useState({bank:'',holder:'',account:'',type:'Ahorro',currency:'DOP'});
 const moduleConfig={
  'Pedidos':['Registro de pedidos','Cliente','Teléfono','Detalle del pedido','Estado'],
  'Personal':['Personal y colaboradores','Nombre','Puesto','Teléfono','Estado'],
  'Turnos':['Planificación de turnos','Colaborador','Fecha','Horario','Estado'],
  'Asistencia':['Control de asistencia','Colaborador','Fecha','Hora','Estado'],
  'Reservaciones':['Reservaciones','Nombre del cliente','Teléfono','Fecha y hora','Personas'],
  'Lista de espera':['Lista de espera','Nombre','Teléfono','Personas','Hora de llegada'],
  'Nueva orden':['Nueva orden de mesa','Mesa','Camarero','Detalle de la orden','Estado'],
  'Mis cuentas':['Cuentas de mesas','Mesa','Cliente','Total','Estado'],
  'Comandas':['Comandas de cocina','Número de orden','Mesa','Detalle','Prioridad'],
  'Preparación':['Seguimiento de preparación','Número de orden','Plato','Responsable','Estado'],
  'Cuentas pendientes':['Cuentas pendientes','Mesa / orden','Cliente','Monto','Estado'],
  'Cobros':['Registro de cobros','Referencia','Cliente','Monto','Método de pago'],
  'Cierre de caja':['Cierre de caja','Responsable','Fecha','Efectivo contado','Observación'],
  'Existencias':['Inventario de productos','Producto','Categoría','Cantidad','Unidad'],
  'Entradas y salidas':['Movimientos de almacén','Producto','Tipo de movimiento','Cantidad','Referencia'],
  'Alertas de stock':['Alertas de inventario','Producto','Existencia actual','Mínimo requerido','Responsable'],
  'Ingresos':['Registro de ingresos','Concepto','Fecha','Monto','Referencia'],
  'Gastos':['Registro de gastos','Concepto','Proveedor','Monto','Fecha'],
  'Reportes':['Centro de reportes','Nombre del reporte','Desde','Hasta','Responsable'],
  'Reportes fiscales':['Reportes fiscales','Tipo de reporte','Periodo','Fecha','Observación'],
  'Órdenes de entrega':['Órdenes de delivery','Número de orden','Cliente','Dirección','Estado'],
  'Repartidores':['Gestión de repartidores','Nombre','Teléfono','Zona','Estado']
 };
 const fields=moduleConfig[page]||[page,'Nombre','Descripción','Fecha','Estado'];
 const rows=records[page]||[];
 function addRecord(e){
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  if(!Object.values(data).some(v=>String(v).trim())) return;
  setRecords(old=>({...old,[page]:[{id:Date.now(),...data},...(old[page]||[])]}));
  e.currentTarget.reset();
  setNotice('Registro agregado a '+page+'. Recuerda: todavía es información temporal de esta sesión.');
 }
 function removeRecord(id){setRecords(old=>({...old,[page]:(old[page]||[]).filter(r=>r.id!==id)}));}

 const current=users.find(u=>u[0]===user)||users[0];
 const role=current[1];
 const nav=navByRole[role]||['Resumen'];
 const available=useMemo(()=>tables.filter(t=>t.status==='Disponible').sort((a,b)=>a.seats-b.seats),[tables]);
 function assign(id){
   const t=tables.find(x=>x.id===id);
   if(!t || t.status!=='Disponible') return;
   setTables(old=>old.map(x=>x.id===id?{...x,status:'Ocupada',guests:Number(guests),server:'camarero01'}:x));
   setNotice(`Mesa ${id} asignada para ${guests} personas. Camarero: camarero01.`);
 }
 function setStatus(id,status){
   setTables(old=>old.map(x=>x.id===id?{...x,status,guests:status==='Disponible'?0:x.guests,server:status==='Disponible'?'':x.server}:x));
   setNotice(`Mesa ${id}: ${status}.`);
 }
 const count=s=>tables.filter(t=>t.status===s).length;
 return <div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="mark">AG</div><div><b>ASIA GOURMET</b><small>GESTIÓN RESTAURANTE</small></div></div>
   <label className="small-label">PERFIL DE DEMOSTRACIÓN</label>
   <select value={user} onChange={e=>{setUser(e.target.value);setPage(navByRole[users.find(u=>u[0]===e.target.value)[1]][0]);}}>
    {users.map(u=><option value={u[0]} key={u[0]}>{u[1]} · {u[0]}</option>)}
   </select>
   <div className="profile"><div className="avatar">{role.slice(0,1)}</div><div><b>{role}</b><small>{user}</small></div></div>
   <label className="small-label">MENÚ DE TRABAJO</label>
   <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>setPage(n)} key={n}>{n}</button>)}</nav>
   <div className="sidebar-foot">Versión de inspección<br/>Accesos simulados</div>
  </aside>
  <main className="main">
   <header><div><span className="eyebrow">OPERACIONES / {role.toUpperCase()}</span><h1>{page}</h1></div><div className="header-right"><span className="live-dot"></span> DEMO · ASIA GOURMET</div></header>
   <div className="notice">{notice}</div>
   {page==='Resumen' && <><section className="stats">
    <div className="stat"><small>Mesas disponibles</small><strong>{count('Disponible')}</strong></div>
    <div className="stat"><small>Mesas ocupadas</small><strong>{count('Ocupada')}</strong></div>
    <div className="stat"><small>Pendientes de limpieza</small><strong>{count('Pendiente de limpieza')}</strong></div>
    <div className="stat"><small>En limpieza</small><strong>{count('En limpieza')}</strong></div>
   </section><section className="panel"><div className="panel-head"><div><h2>Centro de operaciones</h2><p>Vista rápida del restaurante para inspección.</p></div><span className="tag">EN VIVO · DEMO</span></div><div className="quick-grid">{['Recepción y mesas','Comandas de cocina','Caja y cobros','Personal y turnos','Inventario','Menú digital QR'].map((x,i)=><div className="quick" key={x}><span>0{i+1}</span><b>{x}</b><small>Panel de demostración</small></div>)}</div></section></>}
   {(page==='Mesas'||page==='Mis mesas'||page==='Mesas pendientes'||page==='En limpieza') && <section className="panel"><div className="panel-head"><div><h2>Mapa de mesas · salón principal</h2><p>Distribución visual del salón con zonas, pasillos, mesas y capacidad. Selecciona una mesa para consultar su estado.</p></div></div>
    {role==='HOST / Anfitrión'&&<div className="assign"><label>Personas que llegaron <input type="number" min="1" max="20" value={guests} onChange={e=>setGuests(e.target.value)}/></label><div><b>Mesa recomendada:</b> {available.find(t=>t.seats>=Number(guests))?.id ? `Mesa ${available.find(t=>t.seats>=Number(guests)).id} (${available.find(t=>t.seats>=Number(guests)).seats} puestos)`:'No hay mesa disponible con esa capacidad'}</div>{available.filter(t=>t.seats>=Number(guests)).slice(0,3).map(t=><button className="primary" onClick={()=>assign(t.id)} key={t.id}>Asignar mesa {t.id}</button>)}</div>}
    <div className="floorplan"><div className="floor-label entrance">ENTRADA PRINCIPAL</div><div className="floor-label kitchen">COCINA · SOLO PERSONAL</div><div className="floor-label window">VENTANA / TERRAZA</div><div className="floor-bar"><b>BARRA ASIA</b><span>Servicio de bebidas</span><i/><i/><i/><i/><small>4 asientos de barra</small></div><div className="floor-aisle">PASILLO CENTRAL</div><div className="floor-zone zone-vip">SALÓN PRINCIPAL · 20 MESAS</div><div className="floor-zone zone-rest">BAÑOS</div>{tables.map(t=><article className={`floor-table table-pos-${t.id}`} key={t.id}><div className={`table-shape ${t.seats>=6?'large':t.seats===2?'small':''} ${t.status==='Ocupada'?'occupied':t.status==='Pendiente de limpieza'?'dirty':t.status==='En limpieza'?'cleaning':''}`}><b>{t.id}</b><span>{t.seats} puestos</span></div><div className="floor-table-info"><b>Mesa {t.id}</b><span className={'status '+t.status.toLowerCase().replaceAll(' ','-')}>{t.status}</span><small>{t.guests?t.guests+' personas':'Libre de clientes'}</small>{role==='Limpieza'&&t.status==='Pendiente de limpieza'&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Confirmar limpia</button>}{role==='Limpieza'&&t.status==='En limpieza'&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Finalizar limpieza</button>}{role==='HOST / Anfitrión'&&t.status==='Ocupada'&&<button onClick={()=>setNotice('Mesa '+t.id+' ocupada: no se permite reasignar.')}>Ver asignación</button>}</div></article>)}</div><div className="map-legend"><span><i className="legend-dot available"/> Disponible</span><span><i className="legend-dot busy"/> Ocupada</span><span><i className="legend-dot pending"/> Pendiente de limpieza</span><span><i className="legend-dot cleaning"/> En limpieza</span></div></section>}
   {page==='Cuentas bancarias'&&<section className="panel bank-panel"><div className="panel-head"><div><span className="tag">PAGOS POR TRANSFERENCIA</span><h2>Cuentas para realizar pagos</h2><p>Información bancaria para transferencias. Solo el administrador puede agregar o eliminar cuentas.</p></div><strong className="module-count">{bankAccounts.filter(a=>a.active).length} cuentas activas</strong></div>{role==='Administrador'&&<form className="bank-form" onSubmit={e=>{e.preventDefault();if(!accountForm.bank.trim()||!accountForm.account.trim()||!accountForm.holder.trim())return;setBankAccounts(old=>[{id:Date.now(),...accountForm,active:true},...old]);setAccountForm({bank:'',holder:'',account:'',type:'Ahorro',currency:'DOP'});setNotice('Cuenta bancaria agregada.');}}><label>Banco<input value={accountForm.bank} onChange={e=>setAccountForm({...accountForm,bank:e.target.value})} placeholder="Nombre del banco" required/></label><label>Titular<input value={accountForm.holder} onChange={e=>setAccountForm({...accountForm,holder:e.target.value})} placeholder="Nombre del titular" required/></label><label>Número de cuenta<input value={accountForm.account} onChange={e=>setAccountForm({...accountForm,account:e.target.value})} placeholder="Número de cuenta" required/></label><label>Tipo<select value={accountForm.type} onChange={e=>setAccountForm({...accountForm,type:e.target.value})}><option>Ahorro</option><option>Corriente</option></select></label><label>Moneda<select value={accountForm.currency} onChange={e=>setAccountForm({...accountForm,currency:e.target.value})}><option value="DOP">Pesos dominicanos (DOP)</option><option value="USD">Dólares (USD)</option></select></label><button className="primary" type="submit">+ Agregar cuenta</button></form>}<div className="bank-cards">{bankAccounts.filter(a=>role==='Administrador'||a.active).map(a=><article className="bank-card" key={a.id}><div className="bank-card-top"><span className="bank-chip">TRANSFERENCIA</span>{role==='Administrador'&&<button className="bank-remove" onClick={()=>setBankAccounts(old=>old.filter(x=>x.id!==a.id))}>Eliminar</button>}</div><h3>{a.bank}</h3><small>{a.type} · {a.currency}</small><div className="bank-number">{a.account}</div><div className="bank-holder">A nombre de <b>{a.holder}</b></div></article>)}</div><p className="module-warning">Cuentas de muestra: reemplaza los números por los datos oficiales antes de compartirlas con clientes. En esta versión los cambios son temporales y no se guardan permanentemente.</p></section>}
   {page==='Menú QR'&&<section className="panel qr-panel"><div><span className="eyebrow">ACCESO DIRECTO AL MENÚ</span><h2>Escanea para ver nuestro menú</h2><p>Consulta platos, fotografías y precios. El camarero toma tu orden en la mesa.</p><p className="muted">QR de muestra: debe sustituirse por el enlace público definitivo del menú antes de imprimirlo.</p></div><div className="fake-qr" aria-label="Marcador visual QR"><div className="qr-inner">ASIA<br/>MENU</div></div></section>}
   {page==='Usuarios y permisos'&&<section className="panel"><h2>Usuarios de inspección</h2><p>Perfiles de muestra; no son cuentas reales ni contraseñas activas.</p><div className="user-list">{users.map(u=><div key={u[0]}><b>{u[1]}</b><span>{u[0]}</span><small>{u[2]}</small></div>)}</div></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Cuentas bancarias','Menú QR','Usuarios y permisos'].includes(page)&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">PANEL HABILITADO · MODO DEMO</span><h2>{moduleConfig[page]?.[0]||page}</h2><p>Herramientas iniciales para registrar, consultar y organizar información del módulo.</p></div><strong className="module-count">{rows.length} registros</strong></div>
    <form className="module-form" onSubmit={addRecord}>{fields.slice(1).map((field,i)=><label key={field}>{field}{/fecha/i.test(field)?<input name={field} type="date"/>:/monto|cantidad|personas|efectivo|existencia|mínimo/i.test(field)?<input name={field} type="number" min="0" step="0.01" placeholder={field} required={i===0}/>:<input name={field} placeholder={'Escribe '+field.toLowerCase()} required={i===0}/>}</label>)}<button className="primary" type="submit">+ Agregar registro</button></form>
    <div className="module-toolbar"><h3>Registros de {page.toLowerCase()}</h3><input aria-label="Buscar registros" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Buscar en este panel…"/></div>
    {rows.filter(r=>Object.values(r).join(' ').toLowerCase().includes(filter.toLowerCase())).length===0?<div className="module-empty"><b>No hay registros todavía</b><span>Utiliza el formulario para agregar el primer registro de este panel.</span></div>:<div className="module-records">{rows.filter(r=>Object.values(r).join(' ').toLowerCase().includes(filter.toLowerCase())).map(r=><article key={r.id} className="module-record"><div>{fields.slice(1).map(k=>r[k]&&<span key={k}><small>{k}</small><b>{r[k]}</b></span>)}</div><button type="button" onClick={()=>removeRecord(r.id)}>Eliminar</button></article>)}</div>}
    <p className="module-warning">Aviso: este panel ya permite trabajar en pantalla, pero los datos no se guardan permanentemente ni se comparten entre usuarios hasta conectar la API y la base de datos.</p>
   </section>}
   <footer>Asia Gourmet · Plataforma de gestión · Prototipo de inspección</footer>
  </main>
 </div>
}



function App(){
 const [slide,setSlide]=useState(0);
 const [showAdmin,setShowAdmin]=useState(false);
 const [orderOpen,setOrderOpen]=useState(false);
 const slides=[
  {eyebrow:'SABORES QUE CONECTAN',title:'Una experiencia asiática para disfrutar',desc:'Descubre una propuesta gastronómica preparada para compartir, disfrutar y volver.',image:'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1800&q=85'},
  {eyebrow:'FRESCURA Y CALIDAD',title:'Cada plato cuenta una historia',desc:'Ingredientes, sabor y atención en cada visita a Asia Gourmet.',image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1800&q=85'},
  {eyebrow:'TU MOMENTO ASIA GOURMET',title:'Ven a disfrutar. Nosotros nos encargamos del sabor.',desc:'Conoce nuestra propuesta y mantente atento a nuestras novedades.',image:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85'}
 ];
 const slideData=slides[slide];
 if(showAdmin) return <><div className="lobby-adminbar"><button onClick={()=>setShowAdmin(false)}>← Volver al lobby público</button></div><Dashboard/></>;
 return <div className="public-site">
  <div className="topline"><span>SABOR · CALIDAD · HOSPITALIDAD</span><span>ASIA GOURMET · SANTO DOMINGO</span></div>
  <nav className="public-nav"><a className="public-brand" href="#inicio"><span className="public-mark">AG</span><span><b>ASIA GOURMET</b><small>COCINA ASIÁTICA</small></span></a><div className="public-links"><a href="#nosotros">Nosotros</a><a href="#menu">Menú</a><a href="#valores">Nuestra esencia</a><a href="#contacto">Contacto</a></div><button className="admin-entry" onClick={()=>setShowAdmin(true)}>Acceso administrativo</button></nav>
  <section className="hero" id="inicio" style={{backgroundImage:'linear-gradient(90deg,rgba(7,35,32,.83),rgba(7,35,32,.28)),url('+slideData.image+')'}}>
   <div className="hero-copy"><span className="hero-kicker">{slideData.eyebrow}</span><h1>{slideData.title}</h1><p>{slideData.desc}</p><div className="hero-actions"><a href="#menu" className="gold-button">Explorar menú</a><button className="outline-button" onClick={()=>setOrderOpen(true)}>Ordenar para recoger</button></div></div>
   <div className="slide-controls"><button aria-label="Anterior" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}>‹</button><span>0{slide+1} / 0{slides.length}</span><button aria-label="Siguiente" onClick={()=>setSlide((slide+1)%slides.length)}>›</button></div>
  </section>
  <section className="welcome-section" id="nosotros"><div className="section-kicker">BIENVENIDOS A ASIA GOURMET</div><h2>El placer de compartir buenos momentos</h2><p>Somos una propuesta gastronómica inspirada en los sabores de Asia. Queremos que cada visita se convierta en una experiencia agradable, con platos preparados con dedicación y un servicio cercano.</p></section>
  <section className="menu-section" id="menu"><div className="section-kicker">DESCUBRE NUESTRA PROPUESTA</div><h2>Un menú para disfrutar</h2><p className="section-intro">Estamos preparando el catálogo oficial de platos, fotografías y precios de Asia Gourmet.</p><div className="menu-preview"><div><span>01</span><b>Entradas y aperitivos</b><small>Próximamente: selección oficial</small></div><div><span>02</span><b>Platos principales</b><small>Próximamente: selección oficial</small></div><div><span>03</span><b>Bebidas y acompañantes</b><small>Próximamente: selección oficial</small></div></div></section>
  <section className="values-section" id="valores"><div className="section-kicker">LO QUE NOS DEFINE</div><h2>Nuestra esencia</h2><div className="values-grid"><article><span>01</span><h3>Misión</h3><p>Ofrecer una experiencia gastronómica asiática de calidad, con un servicio amable, rápido y atento.</p></article><article><span>02</span><h3>Visión</h3><p>Ser un referente gastronómico en Santo Domingo, reconocido por la calidad, el sabor y la atención.</p></article><article><span>03</span><h3>Valores</h3><p>Calidad, servicio, higiene, responsabilidad, trabajo en equipo y honestidad.</p></article></div></section>
  <section className="contact-section" id="contacto"><div><div className="section-kicker">ASIA GOURMET</div><h2>Estamos preparando algo especial</h2><p>Muy pronto compartiremos nuestros canales oficiales, ubicación, horarios y menú actualizado.</p></div><button className="gold-button" onClick={()=>setOrderOpen(true)}>Consulta pedidos para recoger</button></section>
  {orderOpen&&<div className="order-overlay" role="dialog" aria-modal="true"><div className="order-dialog"><button className="close-order" onClick={()=>setOrderOpen(false)}>×</button><div className="section-kicker">PEDIDOS PARA RECOGER</div><h2>Próximamente disponible</h2><p>El formulario de pedidos se habilitará cuando se conecte el servicio de órdenes y la carta oficial. Así podremos generar tu código de pedido y mostrar su seguimiento real.</p><button className="gold-button" onClick={()=>setOrderOpen(false)}>Entendido</button></div></div>}
  <footer className="public-footer"><span>© {new Date().getFullYear()} Asia Gourmet</span><span>Una experiencia para disfrutar</span><button onClick={()=>setShowAdmin(true)}>Acceso administrativo</button></footer>
 </div>
}
export default App;
