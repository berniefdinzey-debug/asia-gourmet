import React, { useEffect, useMemo, useState } from 'react';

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
 'Administrador':['Resumen','Contenido del lobby','Usuarios y permisos','Mesas','Pedidos','Menú QR','Caja','Inventario','Recursos Humanos','Reportes'],
 'Gerencia':['Resumen','Contenido del lobby','Mesas','Pedidos','Menú QR','Caja','Inventario','Personal','Reportes'],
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
const copy = {
 es:{tag:'COCINA ASIÁTICA · UNA EXPERIENCIA PARA DISFRUTAR',title:'Un viaje de sabores,\nen el corazón de la ciudad.',intro:'Descubre Asia Gourmet: una experiencia gastronómica inspirada en la riqueza de la cocina asiática, pensada para compartir y disfrutar en la mesa.',menu:'Explorar menú',story:'Conócenos',location:'Barrio Chino · Santo Domingo',about:'Nuestra experiencia',aboutText:'Sabores, aromas y una atención pensada para que cada visita sea especial.',menuTitle:'Nuestro menú',menuText:'Estamos preparando la carta digital oficial. Muy pronto podrás consultar aquí nuestros platos, fotografías y precios actualizados.',qrTitle:'Tu menú, a un escaneo',qrText:'Escanea el código QR en el restaurante para consultar el menú. Tu camarero tomará la orden directamente en la mesa.',visit:'Visítanos',visitText:'Ven a disfrutar de Asia Gourmet en el Barrio Chino de Santo Domingo.',admin:'Acceso administrativo',footer:'Una experiencia para compartir.'},
 en:{tag:'ASIAN CUISINE · AN EXPERIENCE TO ENJOY',title:'A journey of flavors,\nin the heart of the city.',intro:'Discover Asia Gourmet: a dining experience inspired by the richness of Asian cuisine, made to share and enjoy at the table.',menu:'Explore menu',story:'Our story',location:'Chinatown · Santo Domingo',about:'The experience',aboutText:'Flavors, aromas and thoughtful service to make every visit special.',menuTitle:'Our menu',menuText:'We are preparing the official digital menu. Soon you will find our dishes, photos and updated prices here.',qrTitle:'Your menu, one scan away',qrText:'Scan the QR code at the restaurant to browse the menu. Your server will take your order at the table.',visit:'Visit us',visitText:'Come and enjoy Asia Gourmet in Santo Domingo’s Chinatown.',admin:'Administrative access',footer:'An experience to share.'},
 zh:{tag:'亚洲美食 · 值得享受的体验',title:'一场味觉之旅，\n就在城市中心。',intro:'探索 Asia Gourmet：灵感源自丰富多彩的亚洲美食文化，适合在餐桌上与亲友共享。',menu:'查看菜单',story:'了解我们',location:'圣多明各唐人街',about:'美食体验',aboutText:'用风味、香气和贴心服务，让每一次到访都成为特别的体验。',menuTitle:'我们的菜单',menuText:'我们正在准备正式的电子菜单。菜单、照片和最新价格即将上线。',qrTitle:'扫码查看菜单',qrText:'在餐厅扫描二维码查看菜单。服务员将在餐桌旁为您记录订单。',visit:'欢迎光临',visitText:'欢迎来到圣多明各唐人街的 Asia Gourmet。',admin:'管理入口',footer:'与您分享美好体验。'}
};
function App(){
 const [user,setUser]=useState(users[0][0]);
 const [page,setPage]=useState('Resumen');
 const [tables,setTables]=useState(initialTables);
 const [guests,setGuests]=useState(2);
 const [notice,setNotice]=useState('Entorno de demostración: los cambios se mantienen en esta sesión y aún no se guardan en una base de datos.');
 const [showAdmin,setShowAdmin]=useState(false);
 const [language,setLanguage]=useState('es');
 const [slideIndex,setSlideIndex]=useState(0);
 const [slides,setSlides]=useState(()=>{try{return JSON.parse(localStorage.getItem('ag_lobby_slides')||'[]')}catch{return []}});
 const [menuItems,setMenuItems]=useState(()=>{try{return JSON.parse(localStorage.getItem('ag_menu_items')||'[]')}catch{return []}});
 const [slideTitle,setSlideTitle]=useState('');
 const [menuName,setMenuName]=useState('');
 const [menuDescription,setMenuDescription]=useState('');
 const [menuPrice,setMenuPrice]=useState('');
 const [menuPhoto,setMenuPhoto]=useState('');
 useEffect(()=>{localStorage.setItem('ag_lobby_slides',JSON.stringify(slides))},[slides]);
 useEffect(()=>{localStorage.setItem('ag_menu_items',JSON.stringify(menuItems))},[menuItems]);
 useEffect(()=>{if(slides.length<2)return;const timer=setInterval(()=>setSlideIndex(i=>(i+1)%slides.length),5500);return()=>clearInterval(timer)},[slides.length]);
 function uploadSlide(file){if(!file)return;const reader=new FileReader();reader.onload=()=>setSlides(old=>[...old,{title:slideTitle.trim()||'Asia Gourmet',image:reader.result}]);reader.readAsDataURL(file);setSlideTitle('')}
 function uploadMenuPhoto(file){if(!file)return;const reader=new FileReader();reader.onload=()=>setMenuPhoto(String(reader.result));reader.readAsDataURL(file)}
 function addMenuItem(){if(!menuName.trim())return;setMenuItems(old=>[...old,{id:Date.now(),name:menuName.trim(),description:menuDescription.trim(),price:menuPrice.trim(),photo:menuPhoto}]);setMenuName('');setMenuDescription('');setMenuPrice('');setMenuPhoto('')}

 const current=users.find(u=>u[0]===user)||users[0];
 const role=current[1];
 const nav=navByRole[role]||['Resumen'];
 const available=useMemo(()=>tables.filter(t=>t.status==='Disponible').sort((a,b)=>a.seats-b.seats),[tables]);
 const t=copy[language];
 function assign(id){
   const table=tables.find(x=>x.id===id);
   if(!table || table.status!=='Disponible') return;
   setTables(old=>old.map(x=>x.id===id?{...x,status:'Ocupada',guests:Number(guests),server:'camarero01'}:x));
   setNotice(`Mesa ${id} asignada para ${guests} personas. Camarero: camarero01.`);
 }
 function setStatus(id,status){
   setTables(old=>old.map(x=>x.id===id?{...x,status,guests:status==='Disponible'?0:x.guests,server:status==='Disponible'?'':x.server}:x));
   setNotice(`Mesa ${id}: ${status}.`);
 }
 const count=status=>tables.filter(table=>table.status===status).length;
 if(!showAdmin) return <div className="public-site">
<header className="public-header"><a className="public-brand" href="#inicio"><span className="brand-seal">AG</span><span><b>ASIA GOURMET</b><small>ASIAN DINING EXPERIENCE</small></span></a><nav className="public-nav"><a href="#experiencia">{t.story}</a><a href="#menu">{t.menuTitle}</a><a href="#galeria">Galería</a><a href="#visitanos">{t.visit}</a></nav><div className="public-tools"><div className="language-switch">{['es','en','zh'].map(code=><button key={code} className={language===code?'selected':''} onClick={()=>setLanguage(code)}>{code.toUpperCase()}</button>)}</div><button className="admin-link" onClick={()=>setShowAdmin(true)}>{t.admin}</button></div></header>
<main>
<section className="hero hero-rebuilt" id="inicio"><div className="hero-copy"><span className="gold-rule"></span><p className="overline">{t.tag}</p><h1>{t.title.split('\n').map((line,i)=><React.Fragment key={line}>{i>0&&<br/>}{line}</React.Fragment>)}</h1><p className="hero-description">{t.intro}</p><div className="hero-actions"><a className="gold-button" href="#menu">{t.menu}</a><a className="text-button" href="#experiencia">{t.story} ↗</a></div><div className="hero-location"><span className="location-dot"></span>{t.location}</div></div>
<div className="hero-gallery">{slides.length?<><img src={slides[slideIndex%slides.length].image} alt={slides[slideIndex%slides.length].title}/><div className="gallery-caption">{slides[slideIndex%slides.length].title}</div><div className="gallery-controls"><button onClick={()=>setSlideIndex(i=>(i-1+slides.length)%slides.length)}>‹</button><span>{slideIndex+1} / {slides.length}</span><button onClick={()=>setSlideIndex(i=>(i+1)%slides.length)}>›</button></div></>:<div className="gallery-empty"><span className="gallery-monogram">AG</span><b>ASIA GOURMET</b><small>GALERÍA DEL RESTAURANTE</small><p>Las fotografías oficiales se mostrarán aquí.</p></div>}</div>
<div className="hero-bottom"><span>ASIA GOURMET</span><span className="hero-bottom-line"></span><span>SANTO DOMINGO · REPÚBLICA DOMINICANA</span></div></section>
<section className="experience-section" id="experiencia"><div className="section-kicker">01 — {t.about}</div><div className="experience-grid"><h2>{t.about}</h2><p>{t.aboutText}</p><div className="experience-note"><span>食</span><small>FOOD · CULTURE · MOMENTS</small></div></div></section>
<section className="menu-section" id="menu"><div className="section-kicker">02 — ASIA GOURMET</div><div className="menu-heading"><div><h2>{t.menuTitle}</h2><p>{t.menuText}</p></div><span className="menu-seal">菜单<br/>MENU</span></div>
{menuItems.length?<div className="real-menu-grid">{menuItems.map(item=><article className="real-menu-card" key={item.id}>{item.photo?<img src={item.photo} alt={item.name}/>:<div className="menu-no-photo">ASIA GOURMET</div>}<div><h3>{item.name}</h3>{item.description&&<p>{item.description}</p>}{item.price&&<strong>{item.price}</strong>}</div></article>)}</div>:<div className="menu-preview"><div className="menu-preview-art"><span>AG</span><small>THE TASTE OF ASIA</small></div><div className="menu-preview-copy"><span className="overline">DIGITAL MENU</span><h3>{t.qrTitle}</h3><p>{t.qrText}</p><span className="coming-soon">MENÚ OFICIAL PENDIENTE DE CARGA</span></div></div>}
<div className="qr-feature"><div><span className="overline">MENÚ DIGITAL · QR</span><h3>{t.qrTitle}</h3><p>{t.qrText}</p><small>Consulta el menú. Ordena con tu camarero en la mesa.</small></div><div className="qr-code-frame"><img alt="Código QR para abrir el menú digital" src={'https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data='+encodeURIComponent(window.location.origin+'/#menu')}/><b>ESCANEA AQUÍ PARA VER EL MENÚ</b></div></div></section>
<section className="gallery-section" id="galeria"><div className="section-kicker">03 — ASIA GOURMET</div><h2>Un espacio para compartir</h2><p>Fotografías del ambiente y la experiencia de Asia Gourmet.</p><div className="gallery-strip">{slides.length?slides.map((s,i)=><button key={i} onClick={()=>{setSlideIndex(i);document.getElementById('inicio')?.scrollIntoView({behavior:'smooth'})}}><img src={s.image} alt={s.title}/></button>):<div className="gallery-pending">Las imágenes del restaurante se incorporarán desde administración.</div>}</div></section>
<section className="visit-section" id="visitanos"><div className="visit-content"><div className="section-kicker">04 — ASIA GOURMET</div><h2>{t.visit}</h2><p>{t.visitText}</p><a href="https://www.instagram.com/asiagourmet_/" target="_blank" rel="noreferrer" className="instagram-link">Instagram oficial ↗</a><div className="visit-place">{t.location}</div><a className="map-link" href="https://www.google.com/maps/search/?api=1&query=Barrio+Chino+Santo+Domingo+Republica+Dominicana" target="_blank" rel="noreferrer">Ver ubicación en el mapa ↗</a></div><div className="visit-mark">AG<span>亚洲美食</span></div></section>
</main><footer className="public-footer"><a className="public-brand" href="#inicio"><span className="brand-seal">AG</span><span><b>ASIA GOURMET</b><small>ASIAN DINING EXPERIENCE</small></span></a><span>{t.footer}</span><button onClick={()=>setShowAdmin(true)}>{t.admin} ↗</button></footer></div>;
 return <div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="mark">AG</div><div><b>ASIA GOURMET</b><small>GESTIÓN RESTAURANTE</small></div></div>
   <label className="small-label">PERFIL DE DEMOSTRACIÓN</label>
   <select value={user} onChange={e=>{setUser(e.target.value);setPage(navByRole[users.find(u=>u[0]===e.target.value)[1]][0]);}}>{users.map(u=><option value={u[0]} key={u[0]}>{u[1]} · {u[0]}</option>)}</select>
   <div className="profile"><div className="avatar">{role.slice(0,1)}</div><div><b>{role}</b><small>{user}</small></div></div>
   <label className="small-label">MENÚ DE TRABAJO</label>
   <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>setPage(n)} key={n}>{n}</button>)}</nav>
   <div className="sidebar-actions"><button onClick={()=>setPage('Resumen')}>← Resumen</button><button onClick={()=>setShowAdmin(false)}>← Volver al lobby</button></div>
   <div className="sidebar-foot">Versión de inspección<br/>Accesos simulados · No son cuentas reales</div>
  </aside>
  <main className="main">
   <header><div><span className="eyebrow">OPERACIONES / {role.toUpperCase()}</span><h1>{page}</h1></div><div className="header-right"><span className="live-dot"></span> DEMO · ASIA GOURMET</div></header>
   <div className="notice">{notice}</div>
   {page==='Contenido del lobby'&&<section className="panel lobby-editor"><div className="panel-head"><div><h2>Editar contenido público</h2><p>Fotografías y platos visibles en el lobby. Esta versión guarda cambios solo en este navegador.</p></div><span className="tag">EDITOR LOCAL · DEMO</span></div><div className="editor-columns">
<div><h3>Carrusel de fotografías</h3><label>Título de fotografía<input value={slideTitle} onChange={e=>setSlideTitle(e.target.value)} placeholder="Ej. Ambiente del restaurante"/></label><label className="file-label">Subir fotografía<input type="file" accept="image/*" onChange={e=>uploadSlide(e.target.files?.[0])}/></label><div className="editor-items">{slides.map((s,i)=><div key={i}><img src={s.image} alt=""/><span>{s.title}</span><button onClick={()=>setSlides(old=>old.filter((_,n)=>n!==i))}>Eliminar</button></div>)}</div></div>
<div><h3>Agregar plato al menú</h3><label>Nombre oficial<input value={menuName} onChange={e=>setMenuName(e.target.value)} placeholder="Nombre del plato"/></label><label>Descripción<textarea value={menuDescription} onChange={e=>setMenuDescription(e.target.value)} placeholder="Descripción"/></label><label>Precio oficial<input value={menuPrice} onChange={e=>setMenuPrice(e.target.value)} placeholder="Precio"/></label><label className="file-label">Fotografía del plato<input type="file" accept="image/*" onChange={e=>uploadMenuPhoto(e.target.files?.[0])}/></label>{menuPhoto&&<img className="menu-photo-preview" src={menuPhoto} alt="Vista previa"/>}<button className="primary" onClick={addMenuItem}>Agregar plato</button><div className="editor-items">{menuItems.map(item=><div key={item.id}>{item.photo&&<img src={item.photo} alt=""/>}<span>{item.name} {item.price}</span><button onClick={()=>setMenuItems(old=>old.filter(x=>x.id!==item.id))}>Eliminar</button></div>)}</div></div></div></section>}
   {page==='Resumen' && <><section className="stats"><div className="stat"><small>Mesas disponibles</small><strong>{count('Disponible')}</strong></div><div className="stat"><small>Mesas ocupadas</small><strong>{count('Ocupada')}</strong></div><div className="stat"><small>Pendientes de limpieza</small><strong>{count('Pendiente de limpieza')}</strong></div><div className="stat"><small>En limpieza</small><strong>{count('En limpieza')}</strong></div></section><section className="panel"><div className="panel-head"><div><h2>Centro de operaciones</h2><p>Vista rápida del restaurante para inspección.</p></div><span className="tag">EN VIVO · DEMO</span></div><div className="quick-grid">{['Recepción y mesas','Comandas de cocina','Caja y cobros','Personal y turnos','Inventario','Menú digital QR'].map((x,i)=><div className="quick" key={x}><span>0{i+1}</span><b>{x}</b><small>Panel de demostración</small></div>)}</div></section></>}
   {(page==='Mesas'||page==='Mis mesas'||page==='Mesas pendientes'||page==='En limpieza') && <section className="panel"><div className="panel-head"><div><h2>Control de mesas</h2><p>Una mesa ocupada no puede asignarse nuevamente. Solo Limpieza confirma que está lista.</p></div></div>{role==='HOST / Anfitrión'&&<div className="assign"><label>Personas que llegaron <input type="number" min="1" max="20" value={guests} onChange={e=>setGuests(e.target.value)}/></label><div><b>Mesa recomendada:</b> {available.find(t=>t.seats>=Number(guests))?.id ? `Mesa ${available.find(t=>t.seats>=Number(guests)).id} (${available.find(t=>t.seats>=Number(guests)).seats} puestos)`:'No hay mesa disponible con esa capacidad'}</div>{available.filter(t=>t.seats>=Number(guests)).slice(0,3).map(t=><button className="primary" onClick={()=>assign(t.id)} key={t.id}>Asignar mesa {t.id}</button>)}</div>}<div className="table-grid">{tables.map(table=><article className="table-card" key={table.id}><div className="table-top"><b>Mesa {table.id}</b><span className={'status '+table.status.toLowerCase().replaceAll(' ','-')}>{table.status}</span></div><strong className="seats">{table.seats} <small>puestos</small></strong><p>{table.guests?`${table.guests} personas · ${table.server}`:'Sin clientes asignados'}</p>{role==='Limpieza'&&table.status==='Pendiente de limpieza'&&<button className="primary" onClick={()=>setStatus(table.id,'Disponible')}>Confirmar limpia</button>}{role==='Limpieza'&&table.status==='En limpieza'&&<button className="primary" onClick={()=>setStatus(table.id,'Disponible')}>Finalizar limpieza</button>}</article>)}</div></section>}
   {page==='Menú QR'&&<section className="panel qr-panel"><div><span className="eyebrow">ACCESO DIRECTO AL MENÚ</span><h2>Escanea para ver nuestro menú</h2><p>El QR real se generará cuando el menú público esté conectado a su dirección definitiva. El camarero toma la orden en la mesa.</p><p className="muted">No se muestra un QR de prueba para evitar imprimir un código que no funcione.</p></div></section>}
   {page==='Usuarios y permisos'&&<section className="panel"><h2>Usuarios de inspección</h2><p>Perfiles de muestra; no son cuentas reales ni contraseñas activas.</p><div className="user-list">{users.map(u=><div key={u[0]}><b>{u[1]}</b><span>{u[0]}</span><small>{u[2]}</small></div>)}</div></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Menú QR','Usuarios y permisos'].includes(page)&&<section className="panel"><span className="tag">PANEL DE DEMOSTRACIÓN</span><h2>{page}</h2><p>La estructura de este departamento está preparada para inspección. Las funciones transaccionales, permisos persistentes y conexión con datos reales quedan pendientes de integración.</p><div className="placeholder"><b>{role}</b><span>Vista inicial del módulo {page.toLowerCase()}.</span><small>Se completará con los procesos, formularios y reportes correspondientes.</small></div></section>}
   <footer>Asia Gourmet · Plataforma de gestión · Prototipo de inspección</footer>
  </main>
 </div>;
}
export default App;
