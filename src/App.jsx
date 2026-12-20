import React, { useMemo, useState } from 'react';

const translations = {
  "Español": {
    "en": "Español",
    "zh": "Español"
  },
  "English": {
    "en": "English",
    "zh": "English"
  },
  "中文": {
    "en": "中文",
    "zh": "中文"
  },
  "Nosotros": {
    "en": "About us",
    "zh": "关于我们"
  },
  "Menú": {
    "en": "Menu",
    "zh": "菜单"
  },
  "Menú QR": {
    "en": "QR Menu",
    "zh": "二维码菜单"
  },
  "Nuestra esencia": {
    "en": "Our values",
    "zh": "我们的理念"
  },
  "Contacto": {
    "en": "Contact",
    "zh": "联系"
  },
  "Acceso administrativo": {
    "en": "Admin access",
    "zh": "管理入口"
  },
  "Volver al lobby público": {
    "en": "Back to public lobby",
    "zh": "返回公众主页"
  },
  "Ver carta y ordenar": {
    "en": "View menu & order",
    "zh": "查看菜单并点餐"
  },
  "Abrir menú QR": {
    "en": "Open QR menu",
    "zh": "打开二维码菜单"
  },
  "BIENVENIDOS A ASIA GOURMET": {
    "en": "WELCOME TO ASIA GOURMET",
    "zh": "欢迎来到亚洲美食"
  },
  "El placer de compartir buenos momentos": {
    "en": "The pleasure of sharing good moments",
    "zh": "分享美好时光的乐趣"
  },
  "CARTA DIGITAL · CONSULTA PÚBLICA": {
    "en": "DIGITAL MENU · PUBLIC VIEW",
    "zh": "电子菜单 · 公开浏览"
  },
  "Sabores para descubrir": {
    "en": "Flavors to discover",
    "zh": "探索美味"
  },
  "Todos": {
    "en": "All",
    "zh": "全部"
  },
  "Entradas": {
    "en": "Starters",
    "zh": "前菜"
  },
  "Platos fuertes": {
    "en": "Main courses",
    "zh": "主菜"
  },
  "Postres": {
    "en": "Desserts",
    "zh": "甜点"
  },
  "Bebidas": {
    "en": "Drinks",
    "zh": "饮品"
  },
  "Ofertas": {
    "en": "Special offers",
    "zh": "优惠"
  },
  "Precio por confirmar": {
    "en": "Price to be confirmed",
    "zh": "价格待确认"
  },
  "Agregar a mi orden +": {
    "en": "Add to my order +",
    "zh": "加入我的订单 +"
  },
  "Disponible próximamente": {
    "en": "Coming soon",
    "zh": "即将推出"
  },
  "Escanea y consulta el menú desde cualquier lugar": {
    "en": "Scan and browse the menu anywhere",
    "zh": "随时扫码查看菜单"
  },
  "Ver menú completo": {
    "en": "View full menu",
    "zh": "查看完整菜单"
  },
  "LO QUE NOS DEFINE": {
    "en": "WHAT DEFINES US",
    "zh": "我们的理念"
  },
  "Misión": {
    "en": "Mission",
    "zh": "使命"
  },
  "Visión": {
    "en": "Vision",
    "zh": "愿景"
  },
  "Valores": {
    "en": "Values",
    "zh": "价值观"
  },
  "VISÍTANOS · BARRIO CHINO": {
    "en": "VISIT US · CHINATOWN",
    "zh": "欢迎光临 · 唐人街"
  },
  "Ubicación": {
    "en": "Location",
    "zh": "地址"
  },
  "Teléfono": {
    "en": "Phone",
    "zh": "电话"
  },
  "Instagram oficial": {
    "en": "Official Instagram",
    "zh": "官方 Instagram"
  },
  "Visitar perfil ↗": {
    "en": "Visit profile ↗",
    "zh": "访问主页 ↗"
  },
  "Llamar al restaurante": {
    "en": "Call the restaurant",
    "zh": "致电餐厅"
  },
  "Ordenar para recoger": {
    "en": "Order for pickup",
    "zh": "预约自取"
  },
  "PEDIDO PARA RECOGER": {
    "en": "PICKUP ORDER",
    "zh": "自取订单"
  },
  "Prepara tu orden": {
    "en": "Prepare your order",
    "zh": "准备您的订单"
  },
  "Nombre y apellido": {
    "en": "Full name",
    "zh": "姓名"
  },
  "Tu número de teléfono": {
    "en": "Your phone number",
    "zh": "电话号码"
  },
  "Tu nombre": {
    "en": "Your name",
    "zh": "您的姓名"
  },
  "Generar número y enviar por WhatsApp": {
    "en": "Generate order number & send via WhatsApp",
    "zh": "生成订单号并通过 WhatsApp 发送"
  },
  "Entendido": {
    "en": "Got it",
    "zh": "知道了"
  },
  "SABOR · CALIDAD · HOSPITALIDAD": {
    "en": "FLAVOR · QUALITY · HOSPITALITY",
    "zh": "风味 · 品质 · 热情"
  },
  "ASIA GOURMET · SANTO DOMINGO": {
    "en": "ASIA GOURMET · SANTO DOMINGO",
    "zh": "亚洲美食 · 圣多明各"
  },
  "ACCESO DIRECTO AL MENÚ": {
    "en": "DIRECT MENU ACCESS",
    "zh": "菜单快捷入口"
  },
  "Escanea para ver nuestro menú": {
    "en": "Scan to view our menu",
    "zh": "扫码查看菜单"
  },
  "OPERACIONES / ": {
    "en": "OPERATIONS / ",
    "zh": "OPERATIONS / "
  },
  "DEMO · ASIA GOURMET": {
    "en": "DEMO · ASIA GOURMET",
    "zh": "DEMO · ASIA GOURMET"
  },
  "PERFIL DE DEMOSTRACIÓN": {
    "en": "DEMO PROFILE",
    "zh": "演示账户"
  },
  "MENÚ DE TRABAJO": {
    "en": "WORK MENU",
    "zh": "工作菜单"
  },
  "Mesas disponibles": {
    "en": "Available tables",
    "zh": "可用餐桌"
  },
  "Mesas ocupadas": {
    "en": "Occupied tables",
    "zh": "已占用餐桌"
  },
  "Pendientes de limpieza": {
    "en": "Awaiting cleaning",
    "zh": "待清洁"
  },
  "En limpieza": {
    "en": "Being cleaned",
    "zh": "清洁中"
  },
  "Centro de operaciones": {
    "en": "Operations center",
    "zh": "运营中心"
  },
  "Vista rápida del restaurante para inspección.": {
    "en": "Quick restaurant overview for inspection.",
    "zh": "餐厅运营概览。"
  },
  "Control de mesas": {
    "en": "Table management",
    "zh": "餐桌管理"
  },
  "Usuarios de inspección": {
    "en": "Demo users",
    "zh": "演示用户"
  },
  "PANEL DE DEMOSTRACIÓN": {
    "en": "DEMO PANEL",
    "zh": "演示面板"
  },
  "Panel de demostración": {
    "en": "Demo panel",
    "zh": "演示面板"
  },
  "Confirmar limpia": {
    "en": "Confirm cleaned",
    "zh": "确认已清洁"
  },
  "Finalizar limpieza": {
    "en": "Finish cleaning",
    "zh": "完成清洁"
  }
};
const t=(value,lang)=>{const item=translations[value];return !item||lang==='es'?value:item[lang==='zh'?'zh':'en']||value;};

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
const initialTables = Array.from({length:20},(_,i)=>({id:i+1,seats:i<4?2:4,status:'Disponible',guests:0,server:''}));
const initialBarSeats = Array.from({length:4},(_,i)=>({id:i+1,status:'Disponible'}));
const navByRole = {
 'Administrador':['Resumen','Punto de venta','Panel de cocina','Usuarios y permisos','Mapa de mesas','Pedidos','Menú QR','Editar menú','Caja','Inventario','Recursos Humanos','Reportes'],
 'Gerencia':['Resumen','Punto de venta','Panel de cocina','Mesas','Pedidos','Menú QR','Editar menú','Caja','Inventario','Personal','Reportes'],
 'Recursos Humanos':['Personal','Turnos','Asistencia'],
 'HOST / Anfitrión':['Mesas','Reservaciones','Lista de espera'],
 'Camarero':['Mapa de mesas','Nueva orden','Panel de cocina','Mis cuentas'],
 'Cocina':['Panel de cocina'],
 'Caja':['Punto de venta','Cuentas pendientes','Cobros','Cierre de caja'],
 'Almacén':['Existencias','Entradas y salidas','Alertas de stock'],
 'Contabilidad':['Ingresos','Gastos','Reportes fiscales'],
 'Limpieza':['Mesas pendientes','En limpieza'],
 'Delivery':['Órdenes de entrega','Repartidores']
};

const demoMenu = [
 {id:1,category:'Entradas',name:'Rollitos primavera',description:'Crujientes rollitos rellenos de vegetales frescos, acompañados de salsa agridulce.',price:285,image:'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80',tag:'Favorito'},
 {id:2,category:'Entradas',name:'Wantán de camarón',description:'Bocados dorados rellenos de camarón, servidos con salsa de la casa.',price:395,image:'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:3,category:'Entradas',name:'Gyozas de pollo',description:'Empanadillas japonesas a la plancha con toque de jengibre y soya.',price:350,image:'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:4,category:'Platos fuertes',name:'Pollo agridulce',description:'Pollo crujiente en salsa agridulce, pimientos y piña. Incluye arroz.',price:495,image:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=700&q=80',tag:'Popular'},
 {id:5,category:'Platos fuertes',name:'Chow fan mixto',description:'Arroz salteado al wok con vegetales, huevo, pollo y camarones.',price:525,image:'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:6,category:'Platos fuertes',name:'Lo mein de res',description:'Fideos salteados con tiras de res, vegetales frescos y salsa oriental.',price:545,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:7,category:'Platos fuertes',name:'Camarones al ajillo',description:'Camarones salteados al ajo con vegetales y arroz jazmín.',price:695,image:'https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?auto=format&fit=crop&w=700&q=80',tag:'Especial'},
 {id:8,category:'Postres',name:'Mochi de vainilla',description:'Suave postre japonés de arroz glutinoso con centro cremoso.',price:225,image:'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:9,category:'Postres',name:'Cheesecake de té verde',description:'Cheesecake cremoso con delicado sabor a matcha.',price:295,image:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:10,category:'Postres',name:'Banana tempura',description:'Banana en tempura ligera, servida con miel y helado.',price:275,image:'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:11,category:'Bebidas',name:'Limonada de la casa',description:'Limón fresco, hielo y un toque de hierbabuena.',price:150,image:'https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:12,category:'Bebidas',name:'Té frío de jazmín',description:'Infusión de jazmín servida fría, suave y refrescante.',price:165,image:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:13,category:'Bebidas',name:'Jugo de chinola',description:'Jugo natural de maracuyá, preparado al momento.',price:175,image:'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=80',tag:''},
 {id:16,category:'Bebidas',name:'Agua natural',description:'Agua embotellada sin gas.',price:0,image:'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:17,category:'Bebidas',name:'Agua con gas',description:'Agua mineral gasificada.',price:0,image:'https://images.unsplash.com/photo-1532634896-26909d0d4b8a?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:18,category:'Bebidas',name:'Refresco cola',description:'Refresco sabor cola, servido frío.',price:0,image:'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:19,category:'Bebidas',name:'Refresco de limón-lima',description:'Refresco cítrico y refrescante.',price:0,image:'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:20,category:'Bebidas',name:'Refresco de naranja',description:'Refresco con sabor a naranja.',price:0,image:'https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:21,category:'Bebidas',name:'Cerveza Presidente',description:'Cerveza dominicana. Venta solo a mayores de edad.',price:0,image:'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:22,category:'Bebidas',name:'Cerveza china Tsingtao',description:'Cerveza de origen chino. Venta solo a mayores de edad.',price:0,image:'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:23,category:'Bebidas',name:'Té chino caliente',description:'Té tradicional chino servido caliente.',price:0,image:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:24,category:'Bebidas',name:'Bebida herbal china',description:'Bebida tradicional de hierbas, servida fría.',price:0,image:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80',tag:'Precio por confirmar'},
 {id:14,category:'Ofertas',name:'Combo Asia para compartir',description:'Selección de entradas y dos platos principales para compartir. Oferta ilustrativa.',price:1195,image:'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=700&q=80',tag:'Oferta'},
 {id:15,category:'Ofertas',name:'Combo individual del wok',description:'Plato del wok con bebida de la casa. Oferta ilustrativa.',price:595,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80',tag:'Oferta'}
];

function Dashboard({menuItems,onMenuChange,lang,setLang,kitchenOrders,setKitchenOrders}){
 const [user,setUser]=useState(users[0][0]);
 const [page,setPage]=useState('Resumen');
 const [tables,setTables]=useState(()=>{try{const v=JSON.parse(localStorage.getItem('asia_gourmet_floor_tables'));if(Array.isArray(v)&&v.length)return v;}catch{}return initialTables;});
 const [barSeats,setBarSeats]=useState(()=>{try{const v=JSON.parse(localStorage.getItem('asia_gourmet_bar_seats'));if(Array.isArray(v))return v;}catch{}return initialBarSeats;});
 React.useEffect(()=>{localStorage.setItem('asia_gourmet_floor_tables',JSON.stringify(tables));},[tables]);
 React.useEffect(()=>{localStorage.setItem('asia_gourmet_bar_seats',JSON.stringify(barSeats));},[barSeats]);
 const [guests,setGuests]=useState(2);
 const [notice,setNotice]=useState('Entorno de demostración: las ventas se guardan en este navegador; falta conectar una base de datos compartida.');
 const [sales,setSales]=useState(()=>{try{return JSON.parse(localStorage.getItem('asia_gourmet_pos_sales'))||[]}catch{return []}});
 React.useEffect(()=>{localStorage.setItem('asia_gourmet_pos_sales',JSON.stringify(sales))},[sales]);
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
 function addTable(){const id=Math.max(0,...tables.map(t=>Number(t.id)||0))+1;setTables(v=>[...v,{id,seats:4,status:'Disponible',guests:0,server:''}]);setNotice('Mesa '+id+' agregada.');}
 function removeTable(id){const t=tables.find(x=>x.id===id);if(!t||t.status!=='Disponible'){setNotice('Solo se eliminan mesas disponibles.');return;}setTables(v=>v.filter(x=>x.id!==id));}
 function addBarSeat(){const id=Math.max(0,...barSeats.map(x=>Number(x.id)||0))+1;setBarSeats(v=>[...v,{id,status:'Disponible'}]);}
 function removeBarSeat(id){const t=barSeats.find(x=>x.id===id);if(t?.status==='Disponible')setBarSeats(v=>v.filter(x=>x.id!==id));}
 const count=s=>tables.filter(t=>t.status===s).length;
 return <div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="mark">AG</div><div><b>ASIA GOURMET</b><small>GESTIÓN RESTAURANTE</small></div></div>
   <div className="language-control"><label>Idioma / Language / 语言</label><select value={lang} onChange={e=>setLang(e.target.value)}><option value="es">Español</option><option value="en">English</option><option value="zh">中文</option></select></div><label className="small-label">{t('PERFIL DE DEMOSTRACIÓN',lang)}</label>
   <select value={user} onChange={e=>{setUser(e.target.value);setPage(navByRole[users.find(u=>u[0]===e.target.value)[1]][0]);}}>
    {users.map(u=><option value={u[0]} key={u[0]}>{u[1]} · {u[0]}</option>)}
   </select>
   <div className="profile"><div className="avatar">{role.slice(0,1)}</div><div><b>{role}</b><small>{user}</small></div></div>
   <label className="small-label">{t('MENÚ DE TRABAJO',lang)}</label>
   <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>setPage(n)} key={n}>{n}</button>)}</nav>
   <div className="sidebar-foot">Versión de inspección<br/>Accesos simulados</div>
  </aside>
  <main className="main">
   <header><div><span className="eyebrow">OPERACIONES / {role.toUpperCase()}</span><h1>{page}</h1></div><div className="header-right"><span className="live-dot"></span> {t('DEMO · ASIA GOURMET',lang)}</div></header>
   <div className="notice">{notice}</div>
   {page==='Resumen' && <><section className="stats">
    <div className="stat"><small>Mesas disponibles</small><strong>{count('Disponible')}</strong></div>
    <div className="stat"><small>Mesas ocupadas</small><strong>{count('Ocupada')}</strong></div>
    <div className="stat"><small>Pendientes de limpieza</small><strong>{count('Pendiente de limpieza')}</strong></div>
    <div className="stat"><small>En limpieza</small><strong>{count('En limpieza')}</strong></div>
   </section><section className="panel"><div className="panel-head"><div><h2>{t('Centro de operaciones',lang)}</h2><p>Vista rápida del restaurante para inspección.</p></div><span className="tag">EN VIVO · DEMO</span></div><div className="quick-grid">{['Recepción y mesas','Comandas de cocina','Caja y cobros','Personal y turnos','Inventario','Menú digital QR'].map((x,i)=><div className="quick" key={x}><span>0{i+1}</span><b>{x}</b><small>Panel de demostración</small></div>)}</div></section></>}
   {page==='Mapa de mesas' && <section className="panel"><div className="panel-head"><div><h2>Mapa de mesas y bar</h2><p>Plano inicial de 20 mesas y zona de bar. La distribución se adaptará cuando envíes la foto del salón.</p></div><span className="tag">PLANO DEL SALÓN</span></div>
    {(role==='Administrador'||role==='Gerencia')&&<div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:16}}><button className="primary" onClick={addTable}>+ Agregar mesa</button><button onClick={addBarSeat}>+ Agregar puesto de bar</button></div>}
    {role==='HOST / Anfitrión'&&<div className="assign"><label>Personas que llegaron <input type="number" min="1" max="20" value={guests} onChange={e=>setGuests(e.target.value)}/></label>{available.filter(t=>t.seats>=Number(guests)).slice(0,3).map(t=><button className="primary" onClick={()=>assign(t.id)} key={t.id}>Asignar mesa {t.id}</button>)}</div>}
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,3fr) minmax(210px,1fr)',gap:18,alignItems:'start'}}>
     <div><div style={{fontWeight:700,color:'#175c4e',marginBottom:10}}>ÁREA DE MESAS · {tables.length}</div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(125px,1fr))',gap:12}}>{tables.map(t=><article key={t.id} style={{border:'1px solid #d9e5dc',borderRadius:12,padding:12,background:t.status==='Ocupada'?'#fff0d7':t.status==='Pendiente de limpieza'?'#f5e9e3':'#f1f8f2',textAlign:'center'}}><b style={{display:'block',color:'#174d40'}}>Mesa {t.id}</b><strong style={{fontSize:22}}>{t.seats}</strong><small style={{display:'block'}}>puestos</small><span style={{fontSize:11,display:'block',margin:'6px 0'}}>{t.status}</span>{t.guests>0&&<small>{t.guests} clientes</small>}{role==='HOST / Anfitrión'&&t.status==='Disponible'&&<button className="primary" onClick={()=>assign(t.id)}>Asignar</button>}{role==='Limpieza'&&['Pendiente de limpieza','En limpieza'].includes(t.status)&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Liberar mesa</button>}{(role==='Administrador'||role==='Gerencia')&&t.status==='Disponible'&&<button style={{display:'block',margin:'8px auto 0',fontSize:11}} onClick={()=>removeTable(t.id)}>Eliminar</button>}</article>)}</div></div>
     <aside style={{border:'1px solid #d8e4d9',borderRadius:12,padding:12,background:'#f7f4e9'}}><div style={{fontWeight:700,color:'#175c4e',textAlign:'center'}}>ZONA DE BAR</div><div style={{background:'#d8c18b',borderRadius:8,padding:12,textAlign:'center',margin:'12px 0',fontWeight:700,color:'#4d3b20'}}>BARRA · BARTENDER</div>{barSeats.map(x=><div key={x.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:6,padding:'9px 4px',borderBottom:'1px solid #e6dfcc'}}><span>Puesto {x.id}</span><small>{x.status}</small>{(role==='Administrador'||role==='Gerencia')&&x.status==='Disponible'&&<button onClick={()=>removeBarSeat(x.id)}>×</button>}</div>)}</aside>
    </div><div style={{display:'flex',gap:14,flexWrap:'wrap',marginTop:16,fontSize:12}}><span>🟢 Disponible</span><span>🟡 Ocupada</span><span>🟤 Limpieza pendiente</span></div>
   </section>}
   {page==='Panel de cocina'&&<KitchenOrders orders={kitchenOrders} onUpdate={(id,status)=>{setKitchenOrders(old=>old.map(o=>o.id===id?{...o,status,updatedAt:new Date().toLocaleTimeString('es-DO')} :o));setNotice(`Orden ${id}: ${status}.`)}}/>}
   {(page==='Punto de venta'||page==='Nueva orden')&&<PointOfSale menuItems={menuItems} sales={sales} tables={tables} role={role} user={user} onOrder={order=>{setKitchenOrders(old=>[order,...old]);setNotice(`Orden ${order.number} enviada a cocina.`)}} onSale={sale=>{setSales(old=>[sale,...old]);setNotice(`Venta ${sale.number} registrada correctamente en este navegador.`)}}/>}
   {page==='Editar menú'&&<MenuEditor menuItems={menuItems} onMenuChange={onMenuChange} setNotice={setNotice} lang={lang}/>}
   {page==='Menú QR'&&<section className="panel qr-panel"><div><span className="eyebrow">{t('ACCESO DIRECTO AL MENÚ',lang)}</span><h2>{t('Escanea para ver nuestro menú',lang)}</h2><p>Este código abre directamente la carta pública de ASIA GOURMET. Los clientes pueden escanearlo con la cámara de su teléfono, consultar los productos y precios vigentes y regresar al restaurante.</p><p className="muted">Enlace del menú: {window.location.origin+'/#menu'}</p><div className="qr-actions"><a className="primary qr-open-link" href="#menu" target="_blank" rel="noreferrer">Abrir menú público ↗</a><button onClick={()=>{const a=document.createElement('a');a.href='https://api.qrserver.com/v1/create-qr-code/?size=900x900&format=png&data='+encodeURIComponent(window.location.origin+'/#menu');a.download='asia-gourmet-menu-qr.png';a.click()}}>Descargar código QR</button><button onClick={()=>window.print()}>Imprimir código QR</button></div></div><div className="real-qr-wrap"><img className="real-menu-qr" src={'https://api.qrserver.com/v1/create-qr-code/?size=360x360&format=png&data='+encodeURIComponent(window.location.origin+'/#menu')} alt="Código QR real del menú público de Asia Gourmet"/><b>ASIA GOURMET</b><small>ESCANEA PARA VER LA CARTA</small></div></section>}
   {page==='Usuarios y permisos'&&<section className="panel"><h2>{t('Usuarios de inspección',lang)}</h2><p>Perfiles de muestra; no son cuentas reales ni contraseñas activas.</p><div className="user-list">{users.map(u=><div key={u[0]}><b>{u[1]}</b><span>{u[0]}</span><small>{u[2]}</small></div>)}</div></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Menú QR','Usuarios y permisos','Punto de venta','Nueva orden','Panel de cocina'].includes(page)&&<section className="panel"><span className="tag">{t('PANEL DE DEMOSTRACIÓN',lang)}</span><h2>{page}</h2><p>La estructura de este departamento está preparada para inspección. Las funciones transaccionales, permisos persistentes y conexión con datos reales quedan pendientes de integración.</p><div className="placeholder"><b>{role}</b><span>Vista inicial del módulo {page.toLowerCase()}.</span><small>Se completará con los procesos, formularios y reportes correspondientes.</small></div></section>}
   <footer>Asia Gourmet · Plataforma de gestión · Prototipo de inspección</footer>
  </main>
 </div>
}




function PointOfSale({menuItems,sales,tables,role,user,onSale,onOrder}){
 const [cart,setCart]=useState([]);
 const [category,setCategory]=useState('Todos');
 const [query,setQuery]=useState('');
 const [service,setService]=useState('Para recoger');
 const [table,setTable]=useState('');
 const [customer,setCustomer]=useState('');
 const [payment,setPayment]=useState('Efectivo');
 const [received,setReceived]=useState('');
 const [lastSale,setLastSale]=useState(null);
 const [filter,setFilter]=useState('Hoy');
 const products=menuItems.filter(p=>Number(p.price)>0&&(category==='Todos'||p.category===category)&&p.name.toLowerCase().includes(query.toLowerCase()));
 const total=cart.reduce((n,p)=>n+p.price*p.qty,0);
 const today=new Date().toLocaleDateString('en-CA');
 const todaySales=sales.filter(s=>s.date===today);
 const todayTotal=todaySales.reduce((n,s)=>n+s.total,0);
 const change=Math.max(0,Number(received||0)-total);
 const add=p=>setCart(old=>{const x=old.find(i=>i.id===p.id);return x?old.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i):[...old,{...p,qty:1}]});
 const qty=(id,d)=>setCart(old=>old.map(p=>p.id===id?{...p,qty:p.qty+d}:p).filter(p=>p.qty>0));
 function finish(){
  if(!cart.length)return;
  if(payment==='Efectivo'&&Number(received)<total){alert('El efectivo recibido debe cubrir el total.');return}
  if(service==='Mesa'&&!table.trim()){alert('Indica el número de mesa.');return}
  const sale={number:'AG-'+Date.now().toString().slice(-8),date:today,time:new Date().toLocaleTimeString('es-DO'),items:cart.map(({id,name,price,qty})=>({id,name,price,qty})),total,service,table:service==='Mesa'?table:'',customer,payment,received:payment==='Efectivo'?Number(received):total,change:payment==='Efectivo'?change:0};
  const kitchenOrder={id:sale.number,number:sale.number,createdAt:sale.time,date:sale.date,items:sale.items,total:sale.total,service:service==='Mesa'?'Mesa':'Para recoger',table:service==='Mesa'?table:'',customer,waiter:role==='Camarero'?user:'Caja',status:'Pendiente',source:role==='Camarero'?'Mesero':'Punto de venta'};
  onOrder(kitchenOrder);onSale(sale);setLastSale(sale);setCart([]);setReceived('');setCustomer('');
 }
 return <div className="pos-layout">
  <section className="panel pos-products"><div className="panel-head"><div><span className="eyebrow">ASIA GOURMET · CAJA</span><h2>Punto de venta</h2><p>Selecciona los productos para crear una cuenta.</p></div><span className="tag">VENTA DIRECTA</span></div>
   <input className="pos-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar producto..."/>
   <div className="pos-categories">{['Todos','Entradas','Platos fuertes','Postres','Bebidas','Ofertas'].map(c=><button className={category===c?'selected':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
   <div className="pos-product-grid">{products.map(p=><button className="pos-product" key={p.id} onClick={()=>add(p)}><img src={p.image} alt=""/><span>{p.name}</span><b>RD$ {Number(p.price).toLocaleString('es-DO')}</b></button>)}</div>
   {!products.length&&<p className="muted">No hay productos con precio asignado en esta categoría.</p>}
  </section>
  <aside className="panel pos-ticket"><div className="panel-head"><div><h2>Cuenta actual</h2><p>{cart.reduce((n,p)=>n+p.qty,0)} artículo(s)</p></div><button onClick={()=>setCart([])}>Vaciar</button></div>
   <label>Tipo de servicio<select value={service} onChange={e=>setService(e.target.value)}><option>Para recoger</option><option>Mesa</option></select></label>
   {service==='Mesa'&&<label>Mesa asignada por el host<select value={table} onChange={e=>setTable(e.target.value)}><option value="">Seleccionar mesa ocupada</option>{tables.filter(x=>x.status==='Ocupada').map(x=><option key={x.id} value={String(x.id)}>Mesa {x.id} · {x.guests} personas</option>)}</select></label>}
   <label>Cliente (opcional)<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Nombre del cliente"/></label>
   <div className="pos-cart">{cart.map(p=><div className="pos-cart-row" key={p.id}><div><b>{p.name}</b><small>RD$ {p.price.toLocaleString('es-DO')} c/u</small></div><div className="pos-qty"><button onClick={()=>qty(p.id,-1)}>−</button><b>{p.qty}</b><button onClick={()=>qty(p.id,1)}>+</button></div><strong>RD$ {(p.price*p.qty).toLocaleString('es-DO')}</strong></div>)}</div>
   <div className="pos-total"><span>Total</span><strong>RD$ {total.toLocaleString('es-DO')}</strong></div>
   <label>Forma de pago<select value={payment} onChange={e=>setPayment(e.target.value)}><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option></select></label>
   {payment==='Efectivo'&&<><label>Efectivo recibido (RD$)<input type="number" min="0" value={received} onChange={e=>setReceived(e.target.value)} placeholder={String(total)}/></label><div className="pos-change">Devuelta: <b>RD$ {change.toLocaleString('es-DO')}</b></div></>}
   <button className="primary pos-charge" disabled={!cart.length} onClick={finish}>Registrar cobro y cerrar venta</button>
   <small className="pos-disclaimer">Las ventas quedan guardadas localmente en este navegador. Aún no se sincronizan con otros dispositivos ni con una base de datos.</small>
  </aside>
  <section className="panel pos-history"><div className="panel-head"><div><h2>Resumen de caja</h2><p>Ventas registradas hoy: {todaySales.length}</p></div><strong>RD$ {todayTotal.toLocaleString('es-DO')}</strong></div>
   {sales.slice(0,8).map(s=><div className="pos-sale-row" key={s.number}><div><b>{s.number}</b><small>{s.time} · {s.service}{s.table?' · Mesa '+s.table:''} · {s.payment}</small></div><strong>RD$ {s.total.toLocaleString('es-DO')}</strong><button onClick={()=>setLastSale(s)}>Ver recibo</button></div>)}
   {!sales.length&&<p className="muted">Todavía no hay ventas registradas.</p>}
  </section>
  {lastSale&&<div className="pos-receipt-overlay"><div className="pos-receipt"><button className="close-order" onClick={()=>setLastSale(null)}>×</button><div className="receipt-brand">ASIA GOURMET</div><p>Calle Benito González #21 · Barrio Chino<br/>Santo Domingo · (809) 682-2861</p><hr/><b>COMPROBANTE DE VENTA</b><p>{lastSale.number}<br/>{lastSale.date} · {lastSale.time}<br/>{lastSale.service}{lastSale.table?' · Mesa '+lastSale.table:''}<br/>Cliente: {lastSale.customer||'Consumidor final'}</p><hr/>{lastSale.items.map((p,i)=><div className="receipt-line" key={i}><span>{p.qty} x {p.name}</span><b>RD$ {(p.qty*p.price).toLocaleString('es-DO')}</b></div>)}<hr/><div className="receipt-line"><b>TOTAL</b><b>RD$ {lastSale.total.toLocaleString('es-DO')}</b></div><p>Pago: {lastSale.payment}<br/>Recibido: RD$ {lastSale.received.toLocaleString('es-DO')}<br/>Devuelta: RD$ {lastSale.change.toLocaleString('es-DO')}</p><p className="receipt-thanks">¡Gracias por su visita!</p><button className="primary no-print" onClick={()=>window.print()}>Imprimir comprobante</button></div></div>}
 </div>;
}

function KitchenOrders({orders,onUpdate}){
 const active=orders.filter(o=>o.status!=='Entregada');
 const groups=[['Pendientes','Pendiente'],['En proceso','En proceso'],['Listas para recoger','Lista']];
 return <section className="panel kitchen-panel"><div className="panel-head"><div><span className="eyebrow">ASIA GOURMET · PRODUCCIÓN</span><h2>Panel de cocina</h2><p>Las comandas nuevas aparecen aquí. Al marcar una orden como lista, el camarero podrá identificarla para recogerla.</p></div><span className="tag">{active.length} ACTIVAS</span></div><div className="kitchen-columns">{groups.map(([title,status])=><section className="kitchen-column" key={status}><h3>{title} <span>{orders.filter(o=>o.status===status).length}</span></h3>{orders.filter(o=>o.status===status).map(o=><article className="kitchen-order" key={o.id}><div className="kitchen-order-top"><b>{o.number}</b><span className={'status '+(status==='Lista'?'ready':status==='En proceso'?'working':'pending')}>{o.status}</span></div><strong>{o.service==='Mesa'?`MESA ${o.table}`:'PARA RECOGER'}</strong><p>{o.customer||'Cliente no indicado'} · {o.waiter||o.source||'Mesero'}</p><ul>{o.items.map((x,i)=><li key={i}><b>{x.qty}×</b> {x.name}</li>)}</ul>{o.notes&&<p>Nota: {o.notes}</p>}<small>{o.createdAt||''} · {o.source||'Orden de mesero'}</small><div className="kitchen-actions">{status==='Pendiente'&&<button className="primary" onClick={()=>onUpdate(o.id,'En proceso')}>Iniciar preparación</button>}{status==='En proceso'&&<button className="primary" onClick={()=>onUpdate(o.id,'Lista')}>Lista</button>}{status==='Lista'&&<button className="primary" onClick={()=>onUpdate(o.id,'Entregada')}>Camarero recogió</button>}</div></article>)}{!orders.some(o=>o.status===status)&&<p className="kitchen-empty">No hay órdenes en esta etapa.</p>}</section>)}</div><div className="kitchen-pickup-list"><h3>Para el camarero · listas para recoger</h3>{orders.filter(o=>o.status==='Lista').map(o=><div key={o.id}><b>{o.number}</b><strong>{o.service==='Mesa'?`Mesa ${o.table}`:'Pedido para recoger'}</strong><span>{o.items.reduce((n,x)=>n+x.qty,0)} artículos · Lista para recoger</span></div>)}{!orders.some(o=>o.status==='Lista')&&<p className="kitchen-empty">Todavía no hay órdenes listas.</p>}</div></section>;
}

function MenuEditor({menuItems,onMenuChange,setNotice,lang}){
 const emptyForm={category:'Entradas',name:'',description:'',price:'',image:'',tag:''};
 const [editing,setEditing]=useState(null);
 const [form,setForm]=useState(emptyForm);
 const [photoName,setPhotoName]=useState('');
 const [photoError,setPhotoError]=useState('');
 const [savingPhoto,setSavingPhoto]=useState(false);
 const readPhoto=async file=>{
  setPhotoError('');
  if(!file)return;
  if(!file.type.startsWith('image/')){setPhotoError('Selecciona un archivo de imagen válido.');return;}
  if(file.size>10*1024*1024){setPhotoError('La imagen supera 10 MB. Selecciona una fotografía más ligera.');return;}
  setSavingPhoto(true);
  try{
   const bitmap=await createImageBitmap(file);
   const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));
   canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
   bitmap.close();
   const dataUrl=canvas.toDataURL('image/webp',0.82);
   setForm(old=>({...old,image:dataUrl}));
   setPhotoName(file.name);
  }catch{setPhotoError('No se pudo procesar la fotografía. Prueba con JPG, PNG o WebP.');}
  finally{setSavingPhoto(false);}
 };
 const startEdit=item=>{setEditing(item.id);setForm({...item,price:String(item.price)});setPhotoName(item.image?.startsWith('data:image/')?'Fotografía guardada en este navegador':'Fotografía de muestra: sube una imagen propia para sustituirla.');setPhotoError('');};
 const reset=()=>{setEditing(null);setForm(emptyForm);setPhotoName('');setPhotoError('');};
 const save=()=>{
  if(!form.name.trim()||form.price===''||!form.category)return;
  if(!form.image?.startsWith('data:image/')){setPhotoError('Sube una fotografía desde tu dispositivo antes de guardar el plato.');return;}
  const item={...form,id:editing||Date.now(),price:Number(form.price)};
  try{
   onMenuChange(old=>editing?old.map(x=>x.id===editing?item:x):[...old,item]);
   reset();
   setNotice('Fotografía incorporada a la carta de demostración en este navegador. El almacenamiento compartido del servidor aún está pendiente.');
  }catch{setPhotoError('No se pudo guardar. La imagen puede superar el espacio disponible del navegador.');}
 };
 return <section className="panel menu-editor"><div className="panel-head"><div><h2>Editor de carta de ejemplo</h2><p>Modifica nombres, descripciones, precios, categorías y fotografías de muestra.</p></div><span className="tag">DATOS DE PRUEBA</span></div><div className="editor-form"><label>Categoría<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Entradas','Platos fuertes','Postres','Bebidas','Ofertas'].map(x=><option key={x}>{x}</option>)}</select></label><label>Nombre del plato<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Nombre del producto"/></label><label>Precio RD$<input type="number" min="0" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="450"/></label><label>Etiqueta opcional<input value={form.tag||''} onChange={e=>setForm({...form,tag:e.target.value})} placeholder="Favorito / Nuevo"/></label><label className="editor-wide">Descripción<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Ingredientes y detalles del plato"/></label><label className="editor-wide">Fotografía del plato · subir desde el dispositivo<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>readPhoto(e.target.files?.[0])}/><small>JPG, PNG, WebP o GIF · máximo 10 MB. La imagen se optimiza antes de guardarse.</small></label>{photoName&&<div className="editor-photo-preview editor-wide">{form.image?.startsWith('data:image/')&&<img src={form.image} alt="Vista previa de la fotografía seleccionada"/>}<span>{photoName}</span></div>}{savingPhoto&&<p className="editor-photo-status editor-wide">Procesando fotografía…</p>}{photoError&&<p className="editor-photo-error editor-wide" role="alert">{photoError}</p>}<div className="editor-actions"><button className="primary" onClick={save} disabled={savingPhoto}>{editing?'Guardar cambios':'Agregar a la carta'}</button>{editing&&<button onClick={reset}>Cancelar</button>}</div></div><div className="editor-list">{menuItems.map(item=><div className="editor-row" key={item.id}><img src={item.image} alt=""/><div><b>{item.name}</b><small>{item.category} · RD$ {Number(item.price).toLocaleString('es-DO')}</small></div><button onClick={()=>startEdit(item)}>Editar</button><button className="delete-menu" onClick={()=>onMenuChange(old=>old.filter(x=>x.id!==item.id))}>Eliminar</button></div>)}</div><p className="editor-footnote">Esta versión de demostración guarda las fotografías optimizadas en el almacenamiento local de este navegador. Todavía no se han subido al almacenamiento permanente del servidor ni se comparten entre dispositivos; esa conexión se realizará con el almacenamiento propio de ASIA GOURMET.</p></section>;
}

function App(){
 const [lang,setLang]=useState(()=>localStorage.getItem('asia_gourmet_lang')||'es');
 const changeLang=value=>{setLang(value);localStorage.setItem('asia_gourmet_lang',value)};
 const [menuItems,setMenuItems]=useState(()=>{try{return JSON.parse(localStorage.getItem('asia_gourmet_demo_menu'))||demoMenu}catch{return demoMenu}});
 const [kitchenOrders,setKitchenOrders]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('asia_gourmet_kitchen_orders'));if(Array.isArray(saved)&&saved.length)return saved;}catch{}return [
   {id:'demo-kitchen-001',number:'DEMO-001',status:'Pendiente',service:'Mesa',table:'04',customer:'Mesa de prueba 04',waiter:'Camarero demo',source:'Ejemplo de demostración',createdAt:'Prueba',items:[{qty:2,name:'Arroz frito especial'},{qty:1,name:'Pollo agridulce'}],notes:'Ejemplo: pulsa “Iniciar preparación”.'},
   {id:'demo-kitchen-002',number:'DEMO-002',status:'En proceso',service:'Recoger',customer:'Cliente demo',waiter:'HOST demo',source:'Ejemplo de demostración',createdAt:'Prueba',items:[{qty:1,name:'Chow mein de camarones'},{qty:2,name:'Rollitos primavera'}],notes:'Ejemplo: pulsa “Lista”.'},
   {id:'demo-kitchen-003',number:'DEMO-003',status:'Lista',service:'Mesa',table:'02',customer:'Mesa de prueba 02',waiter:'Camarero demo',source:'Ejemplo de demostración',createdAt:'Prueba',items:[{qty:1,name:'Sushi variado'},{qty:1,name:'Té frío'}],notes:'Ejemplo: pulsa “Camarero recogió”.'}
  ]});
 React.useEffect(()=>{localStorage.setItem('asia_gourmet_kitchen_orders',JSON.stringify(kitchenOrders))},[kitchenOrders]);
 const [menuCategory,setMenuCategory]=useState('Todos');
 React.useEffect(()=>{localStorage.setItem('asia_gourmet_demo_menu',JSON.stringify(menuItems))},[menuItems]);
 const [slide,setSlide]=useState(0);
 const [showAdmin,setShowAdmin]=useState(false);
 const [orderOpen,setOrderOpen]=useState(false);
 const [cart,setCart]=useState([]);
 const [pickupOpen,setPickupOpen]=useState(false);
 const [customerName,setCustomerName]=useState('');
 const [customerPhone,setCustomerPhone]=useState('');
 const [orderNumber,setOrderNumber]=useState('');
 const addToCart=item=>setCart(old=>{const found=old.find(x=>x.id===item.id);return found?old.map(x=>x.id===item.id?{...x,qty:x.qty+1}:x):[...old,{...item,qty:1}]});
 const cartCount=cart.reduce((sum,item)=>sum+item.qty,0);
 const cartTotal=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
 const submitPickupOrder=e=>{
  e.preventDefault();
  if(!customerName.trim()||!customerPhone.trim()||!cart.length)return;
  const id='AG-'+new Date().toISOString().slice(2,10).replaceAll('-','')+'-'+Math.floor(1000+Math.random()*9000);
  setOrderNumber(id);
  const detail=cart.map(x=>x.qty+' x '+x.name+' — RD$ '+(x.price*x.qty).toLocaleString('es-DO')).join('%0A');
  const message='Hola, ASIA GOURMET. Deseo realizar una orden para recoger.%0AOrden: '+id+'%0ANombre: '+encodeURIComponent(customerName)+'%0ATeléfono: '+encodeURIComponent(customerPhone)+'%0A'+detail+'%0ATOTAL: RD$ '+cartTotal.toLocaleString('es-DO')+'%0APor favor confirmar disponibilidad y tiempo de recogida.';
  const pickupTicket={id,number:id,date:new Date().toLocaleDateString('en-CA'),createdAt:new Date().toLocaleTimeString('es-DO'),items:cart.map(({id,name,price,qty})=>({id,name,price,qty})),total:cartTotal,service:'Para recoger',table:'',customer:customerName,phone:customerPhone,waiter:'Pedido web',source:'Menú público',status:'Pendiente'};
  setKitchenOrders(old=>[pickupTicket,...old]);
  window.open('https://wa.me/18096822861?text='+message,'_blank','noopener,noreferrer');
 };
 const slides=[
  {eyebrow:'LOS FAVORITOS DE LA COMIDA CHINA',title:'Chofán, ramen y mucho más para disfrutar',desc:'Los sabores que más nos gustan: arroz chino, egg rolls crujientes, ramen y especialidades asiáticas para compartir.',image:'https://img0.didiglobal.com/static/soda_public/img_bda865627bd4c21c343e1a7299b91c8d.jpeg4_3'},
  {eyebrow:'FRESCURA Y CALIDAD',title:'Cada plato cuenta una historia',desc:'Ingredientes, sabor y atención en cada visita a Asia Gourmet.',image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1800&q=85'},
  {eyebrow:'TU MOMENTO ASIA GOURMET',title:'Ven a disfrutar. Nosotros nos encargamos del sabor.',desc:'Conoce nuestra propuesta y mantente atento a nuestras novedades.',image:'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=85'},
  {eyebrow:'EL ARTE DEL WOK',title:'Tradición oriental en cada bocado',desc:'Una invitación a descubrir aromas, texturas y sabores preparados al momento.',image:'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1800&q=85'},
  {eyebrow:'UN MOMENTO PARA COMPARTIR',title:'Buenos sabores, mejores encuentros',desc:'Reúnete alrededor de la mesa y disfruta una experiencia llena de sabor.',image:'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=1800&q=85'},
  {eyebrow:'DESCUBRE ASIA GOURMET',title:'Tu próxima experiencia comienza aquí',desc:'Visítanos y déjate sorprender por nuestra propuesta gastronómica.',image:'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1800&q=85'}
 ];
 const slideData=slides[slide];
 if(showAdmin) return <><div className="lobby-adminbar"><button onClick={()=>setShowAdmin(false)}>← {t('Volver al lobby público',lang)}</button><select aria-label="Language" value={lang} onChange={e=>changeLang(e.target.value)}><option value="es">Español</option><option value="en">English</option><option value="zh">中文</option></select></div><Dashboard menuItems={menuItems} onMenuChange={setMenuItems} lang={lang} setLang={changeLang} kitchenOrders={kitchenOrders} setKitchenOrders={setKitchenOrders}/></>;
 return <div className="public-site">
  <div className="topline"><span>{t('SABOR · CALIDAD · HOSPITALIDAD',lang)}</span><span>ASIA GOURMET · SANTO DOMINGO</span></div>
  <nav className="public-nav"><select className="language-select" aria-label="Language" value={lang} onChange={e=>changeLang(e.target.value)}><option value="es">Español</option><option value="en">English</option><option value="zh">中文</option></select><a className="public-brand" href="#inicio"><span className="public-mark">AG</span><span><b>ASIA GOURMET</b><small>COCINA ASIÁTICA</small></span></a><div className="public-links"><a href="#nosotros">{t('Nosotros',lang)}</a><a href="#menu">{t('Menú',lang)}</a><a href="#menu-qr">{t('Menú QR',lang)}</a><a href="#valores">{t('Nuestra esencia',lang)}</a><a href="#contacto">{t('Contacto',lang)}</a></div><button className="admin-entry" onClick={()=>setShowAdmin(true)}>{t('Acceso administrativo',lang)}</button></nav>
  <section className="hero" id="inicio" style={{backgroundImage:'linear-gradient(90deg,rgba(7,35,32,.83),rgba(7,35,32,.28)),url('+slideData.image+')'}}>
   <div className="hero-copy"><span className="hero-kicker">{slideData.eyebrow}</span><h1>{slideData.title}</h1><p>{slideData.desc}</p><div className="hero-actions"><a href="#menu" className="gold-button">{t('Ver carta y ordenar',lang)}</a><a className="outline-button" href="#menu-qr">{t('Abrir menú QR',lang)}</a></div></div>
   <div className="slide-controls"><button aria-label="Anterior" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}>‹</button><span>0{slide+1} / 0{slides.length}</span><button aria-label="Siguiente" onClick={()=>setSlide((slide+1)%slides.length)}>›</button></div>
  </section>
  <section className="welcome-section" id="nosotros"><div className="section-kicker">{t('BIENVENIDOS A ASIA GOURMET',lang)}</div><h2>{t('El placer de compartir buenos momentos',lang)}</h2><p>Somos una propuesta gastronómica inspirada en los sabores de Asia. Queremos que cada visita se convierta en una experiencia agradable, con platos preparados con dedicación y un servicio cercano.</p></section>
  <section className="menu-section" id="menu"><div className="section-kicker">{t('CARTA DIGITAL · CONSULTA PÚBLICA',lang)}</div><h2>{t('Sabores para descubrir',lang)}</h2><p className="section-intro">{lang==='es'?'Consulta las categorías, fotografías, descripciones y precios. La carta se muestra directamente, sin iniciar sesión.':lang==='en'?'Browse categories, photos, descriptions and prices. No sign-in is required.':'浏览分类、图片、介绍和价格。无需登录即可查看菜单。'}</p><div className="menu-tabs">{['Todos','Entradas','Platos fuertes','Postres','Bebidas','Ofertas'].map(cat=><button key={cat} className={menuCategory===cat?'selected':''} onClick={()=>setMenuCategory(cat)} >{t(cat,lang)}</button>)}</div><div className="dish-grid">{menuItems.filter(item=>menuCategory==='Todos'||item.category===menuCategory).map(item=><article className="dish-card" key={item.id}><div className="dish-image-wrap"><img src={item.image} alt={item.name} loading="lazy"/>{item.tag&&<span className="dish-tag">{item.tag}</span>}</div><div className="dish-info"><div className="dish-title-row"><h3>{t(item.name,lang)}</h3><strong>{Number(item.price)>0?`RD$ ${Number(item.price).toLocaleString('es-DO')}`:'Precio por confirmar'}</strong></div><p>{lang==='es'?item.description:lang==='en'?item.description:item.description}</p><small>{t(item.category,lang).toUpperCase()} · ASIA GOURMET</small><button className="add-to-order" disabled={Number(item.price)<=0} onClick={()=>addToCart(item)}>{Number(item.price)>0?'Agregar a mi orden +':'Disponible próximamente'}</button></div></article>)}</div><div className="menu-demo-note">Aviso: confirma disponibilidad y precios vigentes con nuestro equipo antes de realizar tu pedido. Las ofertas mostradas son ilustrativas hasta ser confirmadas por el restaurante.</div></section>
  <section className="qr-public-section" id="menu-qr"><div className="qr-public-copy"><div className="section-kicker">CARTA DIGITAL · ACCESO DIRECTO</div><h2>{t('Escanea y consulta el menú desde cualquier lugar',lang)}</h2><p>La carta está disponible en esta página para que puedas revisar platos, descripciones y precios antes de venir o solicitar tu pedido para recoger.</p><a href="#menu" className="gold-button">{t('Ver menú completo',lang)}</a></div><a className="public-qr" href="#menu" aria-label="Abrir menú digital"><img src={'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='+encodeURIComponent(window.location.origin+'/#menu')} alt="Código QR del menú digital"/><span>ESCANEA PARA VER LA CARTA</span></a></section>
  <section className="values-section" id="valores"><div className="section-kicker">{t('LO QUE NOS DEFINE',lang)}</div><h2>{t('Nuestra esencia',lang)}</h2><div className="values-grid"><article><span>01</span><h3>{t('Misión',lang)}</h3><p>Ofrecer una experiencia gastronómica asiática de calidad, con un servicio amable, rápido y atento.</p></article><article><span>02</span><h3>{t('Visión',lang)}</h3><p>Ser un referente gastronómico en Santo Domingo, reconocido por la calidad, el sabor y la atención.</p></article><article><span>03</span><h3>{t('Valores',lang)}</h3><p>Calidad, servicio, higiene, responsabilidad, trabajo en equipo y honestidad.</p></article></div></section>
  <section className="contact-section" id="contacto"><div className="contact-copy"><div className="section-kicker">{t('VISÍTANOS · BARRIO CHINO',lang)}</div><h2>ASIA GOURMET</h2><p>Cocina asiática en el corazón del Barrio Chino de Santo Domingo. Ven a disfrutar de nuestra propuesta gastronómica y recibe atención directamente en tu mesa.</p><div className="contact-details"><a className="contact-link" href="https://www.google.com/maps/search/?api=1&query=Calle+Benito+Gonzalez+21%2C+Barrio+Chino%2C+Santo+Domingo%2C+Republica+Dominicana" target="_blank" rel="noreferrer"><b>⌖ Ubicación</b><span>Calle Benito González #21, Barrio Chino, Santo Domingo</span><small>Ver ubicación en Google Maps ↗</small></a><a className="contact-link" href="tel:+18096822861"><b>☎ Teléfono</b><span>(809) 682-2861</span><small>{t('Llamar al restaurante',lang)}</small></a><a className="contact-link" href="https://www.instagram.com/asiagourmet_?knvt=MXBwbGJ3dzZoeHZlZA==" target="_blank" rel="noreferrer"><b>◎ Instagram oficial</b><span>@asiagourmet_</span><small>{t('Visitar perfil ↗',lang)}</small></a><a className="contact-link" href="https://www.pedidosya.com.do/" target="_blank" rel="noreferrer"><b>PedidosYa</b><span>Consulta las opciones de delivery disponibles</span><small>Abrir PedidosYa ↗</small></a></div><p className="contact-note">Escanea el código QR del menú para consultar la carta. Para ordenar en el restaurante, solicita atención de tu camarero.</p></div></section>
  {orderOpen&&<div className="order-overlay" role="dialog" aria-modal="true"><div className="order-dialog"><button className="close-order" onClick={()=>setOrderOpen(false)}>×</button><div className="section-kicker">PEDIDOS PARA RECOGER</div><h2>Próximamente disponible</h2><p>El formulario de pedidos se habilitará cuando se conecte el servicio de órdenes y la carta oficial. Así podremos generar tu código de pedido y mostrar su seguimiento real.</p><button className="gold-button" onClick={()=>setOrderOpen(false)}>{t('Entendido',lang)}</button></div></div>}
  <div className="order-dock"><span>{cartCount} artículo(s) · RD$ {cartTotal.toLocaleString('es-DO')}</span><button onClick={()=>setPickupOpen(true)} disabled={!cart.length}>{t('Ordenar para recoger',lang)}</button></div>
  {pickupOpen&&<div className="order-overlay" role="dialog" aria-modal="true"><form className="order-dialog pickup-dialog" onSubmit={submitPickupOrder}><button type="button" className="close-order" onClick={()=>setPickupOpen(false)}>×</button><div className="section-kicker">{t('PEDIDO PARA RECOGER',lang)}</div><h2>{t('Prepara tu orden',lang)}</h2>{orderNumber&&<p className="order-confirmation">Número asignado: <b>{orderNumber}</b>. Envía el pedido por WhatsApp para que el restaurante confirme disponibilidad y tiempo de recogida.</p>}<div className="cart-lines">{cart.map(item=><div key={item.id}><span>{item.qty} × {item.name}</span><b>RD$ {(item.qty*item.price).toLocaleString('es-DO')}</b></div>)}</div><div className="cart-total">Total estimado: RD$ {cartTotal.toLocaleString('es-DO')}</div><label>{t('Nombre y apellido',lang)}<input required value={customerName} onChange={e=>setCustomerName(e.target.value)} placeholder="Tu nombre"/></label><label>{t('Tu número de teléfono',lang)}<input required type="tel" value={customerPhone} onChange={e=>setCustomerPhone(e.target.value)} placeholder="809 000 0000"/></label><button className="gold-button submit-order" type="submit">{t('Generar número y enviar por WhatsApp',lang)}</button><small>El número se genera al preparar el mensaje. La orden queda confirmada cuando el restaurante responda por WhatsApp.</small></form></div>}
  <footer className="public-footer"><span>© {new Date().getFullYear()} Asia Gourmet</span><span>Una experiencia para disfrutar</span><button onClick={()=>setShowAdmin(true)}>{t('Acceso administrativo',lang)}</button></footer>
 </div>
}
export default App;
