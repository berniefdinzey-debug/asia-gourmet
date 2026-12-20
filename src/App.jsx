import React, { useEffect, useMemo, useState } from 'react';
import { API_CONFIGURED, apiLogin, apiMe, apiLogout } from './lib/api.js';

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
function App(){
 const [authUser,setAuthUser]=useState(null);
 const [token,setToken]=useState(()=>sessionStorage.getItem('ag_session_token')||'');
 const [loginUsername,setLoginUsername]=useState('');
 const [loginPassword,setLoginPassword]=useState('');
 const [loginError,setLoginError]=useState('');
 const [loginBusy,setLoginBusy]=useState(false);
 const [restoring,setRestoring]=useState(Boolean(sessionStorage.getItem('ag_session_token')));
 const [page,setPage]=useState('Resumen');
 const [tables,setTables]=useState(initialTables);
 const [guests,setGuests]=useState(2);
 const [notice,setNotice]=useState('Acceso conectado. Los módulos operativos que aún no están integrados se identifican como demostración.');
 const user=authUser?.username||'';
 const role=authUser?.role||'';
 const nav=(navByRole[role]||['Resumen']).filter(item=>item!=='Usuarios y permisos'||authUser?.isPrimaryAdmin);
 const available=useMemo(()=>tables.filter(t=>t.status==='Disponible').sort((a,b)=>a.seats-b.seats),[tables]);
 useEffect(()=>{
  if(!token) return;
  let active=true;
  apiMe(token).then(data=>{if(active)setAuthUser(data.user);}).catch(()=>{
   sessionStorage.removeItem('ag_session_token');
   if(active){setToken('');setAuthUser(null);setNotice('La sesión anterior venció. Inicie sesión nuevamente.');}
  }).finally(()=>{if(active)setRestoring(false);});
  return ()=>{active=false;};
 },[]);
 async function handleLogin(event){
  event.preventDefault();setLoginError('');setLoginBusy(true);
  try{
   const data=await apiLogin(loginUsername.trim(),loginPassword);
   sessionStorage.setItem('ag_session_token',data.token);
   setToken(data.token);setAuthUser(data.user);setLoginPassword('');setPage((navByRole[data.user.role]||['Resumen']).filter(item=>item!=='Usuarios y permisos'||data.user.isPrimaryAdmin)[0]);
   setNotice(`Sesión iniciada como ${data.user.displayName}.`);
  }catch(error){setLoginError(error.message||'No se pudo iniciar sesión.');}
  finally{setLoginBusy(false);}
 }
 async function handleLogout(){
  const activeToken=token;
  try{if(activeToken)await apiLogout(activeToken);}catch{}
  sessionStorage.removeItem('ag_session_token');setToken('');setAuthUser(null);setPage('Resumen');setLoginError('');setNotice('Sesión cerrada correctamente.');
 }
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
 if(restoring) return <div className="lobby"><div className="login-card"><div className="lobby-mark">AG</div><h1>Verificando sesión</h1><p>Comprobando el acceso seguro…</p></div></div>;
 if(!authUser) return <div className="lobby"><form className="login-card" onSubmit={handleLogin}><div className="lobby-mark">AG</div><p className="lobby-kicker">ASIA GOURMET · ÁREA PRIVADA</p><h1>Acceso administrativo</h1><p>Ingrese con el usuario y la contraseña asignados por el administrador.</p>{!API_CONFIGURED&&<div className="login-error">La API todavía no está configurada. Defina VITE_API_BASE_URL en el entorno de publicación.</div>}{loginError&&<div className="login-error" role="alert">{loginError}</div>}<label className="login-field">Usuario<input autoComplete="username" value={loginUsername} onChange={event=>setLoginUsername(event.target.value)} required /></label><label className="login-field">Contraseña<input type="password" autoComplete="current-password" value={loginPassword} onChange={event=>setLoginPassword(event.target.value)} required /></label><button className="lobby-primary" type="submit" disabled={!API_CONFIGURED||loginBusy}>{loginBusy?'Validando…':'Iniciar sesión'}</button><small>Acceso protegido · Las credenciales se validan en el servidor.</small></form></div>;
 return <div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="mark">AG</div><div><b>ASIA GOURMET</b><small>GESTIÓN RESTAURANTE</small></div></div>
   <div className="profile"><div className="avatar">{role.slice(0,1)}</div><div><b>{authUser.displayName}</b><small>{role} · {user}</small></div></div>
   <label className="small-label">MENÚ DE TRABAJO</label>
   <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>setPage(n)} key={n}>{n}</button>)}</nav>
   <div className="sidebar-actions"><button onClick={()=>setPage('Resumen')}>← Menú principal</button><button onClick={handleLogout}>Cerrar sesión</button></div>
   <div className="sidebar-foot">Versión de inspección<br/>Accesos simulados</div>
  </aside>
  <main className="main">
   <header><div><span className="eyebrow">OPERACIONES / {role.toUpperCase()}</span><h1>{page}</h1></div><div className="header-actions"><button className="header-back" onClick={()=>setPage('Resumen')}>← Menú principal</button><div className="header-right"><span className="live-dot"></span> SESIÓN AUTENTICADA · ASIA GOURMET</div></div></header>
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
   {page==='Usuarios y permisos'&&<section className="panel"><h2>Usuarios y permisos</h2><p>La administración de cuentas se completará en la siguiente etapa. Esta sesión sí está validada por el servidor.</p><div className="placeholder"><b>{authUser.isPrimaryAdmin?'Administrador principal':'Administrador'}</b><span>{authUser.displayName} · {authUser.username}</span><small>Rol: {authUser.role}. La API actual permite consultar y crear usuarios solo al administrador principal; la interfaz de gestión todavía no está implementada.</small></div></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Menú QR','Usuarios y permisos'].includes(page)&&<section className="panel"><span className="tag">PANEL DE DEMOSTRACIÓN</span><h2>{page}</h2><p>La estructura de este departamento está preparada para inspección. Las funciones transaccionales, permisos persistentes y conexión con datos reales quedan pendientes de integración.</p><div className="placeholder"><b>{role}</b><span>Vista inicial del módulo {page.toLowerCase()}.</span><small>Se completará con los procesos, formularios y reportes correspondientes.</small></div></section>}
   <footer>Asia Gourmet · Acceso autenticado · Módulos operativos en integración</footer>
  </main>
 </div>
}
export default App;
