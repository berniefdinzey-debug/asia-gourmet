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
  {id:2,seats:2,status:'Disponible',guests:0,server:''},
  {id:3,seats:4,status:'Ocupada',guests:3,server:'camarero01'},
  {id:4,seats:4,status:'Disponible',guests:0,server:''},
  {id:5,seats:6,status:'Pendiente de limpieza',guests:5,server:'camarero01'},
  {id:6,seats:8,status:'En limpieza',guests:0,server:''},
];
const navByRole = {
 'Administrador':['Resumen','Usuarios y permisos','Mesas','Pedidos','Menú QR','Caja','Inventario','Recursos Humanos','Reportes'],
 'Gerencia':['Resumen','Mesas','Pedidos','Menú QR','Caja','Inventario','Personal','Reportes'],
 'Recursos Humanos':['Personal','Turnos','Asistencia'],
 'HOST / Anfitrión':['Mesas','Reservaciones','Lista de espera'],
 'Camarero':['Mis mesas','Nueva orden','Mis cuentas'],
 'Cocina':['Comandas','Preparación'],
 'Caja':['Cuentas pendientes','Cobros','Cierre de caja'],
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
 const [records,setRecords]=useState({});
 const [filter,setFilter]=useState('');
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
   {(page==='Mesas'||page==='Mis mesas'||page==='Mesas pendientes'||page==='En limpieza') && <section className="panel"><div className="panel-head"><div><h2>Control de mesas</h2><p>Una mesa ocupada no puede asignarse nuevamente. Solo Limpieza confirma que está lista.</p></div></div>
    {role==='HOST / Anfitrión'&&<div className="assign"><label>Personas que llegaron <input type="number" min="1" max="20" value={guests} onChange={e=>setGuests(e.target.value)}/></label><div><b>Mesa recomendada:</b> {available.find(t=>t.seats>=Number(guests))?.id ? `Mesa ${available.find(t=>t.seats>=Number(guests)).id} (${available.find(t=>t.seats>=Number(guests)).seats} puestos)`:'No hay mesa disponible con esa capacidad'}</div>{available.filter(t=>t.seats>=Number(guests)).slice(0,3).map(t=><button className="primary" onClick={()=>assign(t.id)} key={t.id}>Asignar mesa {t.id}</button>)}</div>}
    <div className="table-grid">{tables.map(t=><article className="table-card" key={t.id}><div className="table-top"><b>Mesa {t.id}</b><span className={'status '+t.status.toLowerCase().replaceAll(' ','-')}>{t.status}</span></div><strong className="seats">{t.seats} <small>puestos</small></strong><p>{t.guests?`${t.guests} personas · ${t.server}`:'Sin clientes asignados'}</p>
    {role==='Limpieza'&&t.status==='Pendiente de limpieza'&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Confirmar limpia</button>}
    {role==='Limpieza'&&t.status==='En limpieza'&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Finalizar limpieza</button>}
    {role==='HOST / Anfitrión'&&t.status==='Ocupada'&&<button onClick={()=>setNotice(`Mesa ${t.id} ocupada: no se permite reasignar.`)}>Ver asignación</button>}
    </article>)}</div></section>}
   {page==='Menú QR'&&<section className="panel qr-panel"><div><span className="eyebrow">ACCESO DIRECTO AL MENÚ</span><h2>Escanea para ver nuestro menú</h2><p>Consulta platos, fotografías y precios. El camarero toma tu orden en la mesa.</p><p className="muted">QR de muestra: debe sustituirse por el enlace público definitivo del menú antes de imprimirlo.</p></div><div className="fake-qr" aria-label="Marcador visual QR"><div className="qr-inner">ASIA<br/>MENU</div></div></section>}
   {page==='Usuarios y permisos'&&<section className="panel"><h2>Usuarios de inspección</h2><p>Perfiles de muestra; no son cuentas reales ni contraseñas activas.</p><div className="user-list">{users.map(u=><div key={u[0]}><b>{u[1]}</b><span>{u[0]}</span><small>{u[2]}</small></div>)}</div></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Menú QR','Usuarios y permisos'].includes(page)&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">PANEL HABILITADO · MODO DEMO</span><h2>{moduleConfig[page]?.[0]||page}</h2><p>Herramientas iniciales para registrar, consultar y organizar información del módulo.</p></div><strong className="module-count">{rows.length} registros</strong></div>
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
