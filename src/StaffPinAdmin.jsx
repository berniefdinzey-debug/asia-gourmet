import React, { useEffect, useState } from "react";
import { assignStaffPin, createStaffUser, listStaffUsers } from "./staffAuth";

const ROLES = ["Caja", "Cocina", "Camarero", "HOST / Anfitrión", "Contabilidad", "Almacén", "Limpieza", "Delivery", "Gerencia", "Administrador"];

export default function StaffPinAdmin({ authUser }) {
  const [staff, setStaff] = useState([]);
  const [pins, setPins] = useState({});
  const [busy, setBusy] = useState({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ display_name: "", role: "Camarero", pin: "", username: "", password: "" });
  const [creating, setCreating] = useState(false);

  async function refresh() {
    setError("");
    try {
      const result = await listStaffUsers(authUser.token);
      setStaff(result.users || []);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { refresh(); }, []);

  async function submitNewUser(e) {
    e.preventDefault();
    if (creating) return;
    setError(""); setNotice("");
    if (!form.display_name.trim()) return setError("Escribe el nombre del empleado.");
    if (!/^\\d{4}$/.test(form.pin)) return setError("El PIN debe tener exactamente cuatro números.");
    if (form.username.trim().length < 3) return setError("Escribe un usuario provisional de al menos 3 caracteres.");
    if (form.password.length < 8) return setError("La contraseña provisional debe tener al menos 8 caracteres.");
    setCreating(true);
    try {
      const result = await createStaffUser(authUser.token, { ...form, display_name: form.display_name.trim(), username: form.username.trim().toLowerCase() });
      setForm({ display_name: "", role: "Camarero", pin: "", username: "", password: "" });
      setNotice("Usuario creado correctamente: " + result.user.display_name + ". Ya puede entrar con su PIN o con sus credenciales provisionales.");
      await refresh();
    } catch (e) { setError(e.message); }
    finally { setCreating(false); }
  }

  async function savePin(user) {
    const pin = pins[user.id] || "";
    if (!/^\\d{4}$/.test(pin)) { setError("El PIN debe tener exactamente cuatro números."); return; }
    setBusy(old => ({ ...old, [user.id]: true })); setError(""); setNotice("");
    try {
      await assignStaffPin(authUser.token, user.id, pin);
      setPins(old => ({ ...old, [user.id]: "" }));
      setNotice("PIN guardado para " + user.display_name + ".");
      await refresh();
    } catch (e) { setError(e.message); }
    finally { setBusy(old => ({ ...old, [user.id]: false })); }
  }

  return <section className="panel staff-pin-admin">
    <div className="panel-head"><div><span className="tag">ACCESO DEL PERSONAL</span><h2>Usuarios y PIN rápido</h2><p>Registra empleados con su función, PIN personal y acceso alternativo con usuario y contraseña.</p></div></div>
    {error && <p className="staff-access-error" role="alert">{error}</p>}
    {notice && <p className="staff-pin-success" role="status">{notice}</p>}
    <form className="staff-user-create" onSubmit={submitNewUser}>
      <div className="staff-user-create-heading"><b>Registrar nuevo usuario</b><span>Los campos son para el acceso del empleado; el PIN debe ser único.</span></div>
      <label>Nombre del empleado<input autoComplete="off" value={form.display_name} onChange={e=>setForm(old=>({...old,display_name:e.target.value}))} placeholder="Nombre y apellido" required maxLength={120}/></label>
      <label>Función<select value={form.role} onChange={e=>setForm(old=>({...old,role:e.target.value}))}>{ROLES.map(role=><option key={role} value={role}>{role}</option>)}</select></label>
      <label>PIN de cuatro dígitos<input type="password" inputMode="numeric" autoComplete="new-password" maxLength={4} value={form.pin} onChange={e=>setForm(old=>({...old,pin:e.target.value.replace(/\\D/g,"").slice(0,4)}))} placeholder="••••" required/></label>
      <label>Usuario provisional<input autoComplete="off" value={form.username} onChange={e=>setForm(old=>({...old,username:e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g,"")}))} placeholder="ej. juan.mesero" required minLength={3} maxLength={40}/></label>
      <label>Contraseña provisional<input type="password" autoComplete="new-password" value={form.password} onChange={e=>setForm(old=>({...old,password:e.target.value}))} placeholder="Mínimo 8 caracteres" required minLength={8} maxLength={128}/></label>
      <button className="primary" type="submit" disabled={creating}>{creating ? "Creando usuario…" : "Registrar usuario"}</button>
      <small>El empleado podrá entrar con su PIN o con el usuario y contraseña de respaldo. No se obliga a cambiar la contraseña al primer acceso.</small>
    </form>
    <div className="staff-pin-list">{staff.map(user=><article className="staff-pin-row" key={user.id}>
      <div><b>{user.display_name}</b><span>{user.role} · {user.username}</span><small>{user.is_active ? "Activo" : "Inactivo"} · {user.pin_enabled ? "PIN configurado" : "Sin PIN"}</small></div>
      {user.is_active && <div className="staff-pin-set"><input aria-label={"Nuevo PIN para "+user.display_name} type="password" inputMode="numeric" maxLength={4} placeholder="4 números" value={pins[user.id]||""} onChange={e=>setPins(old=>({...old,[user.id]:e.target.value.replace(/\\D/g,"").slice(0,4)}))}/><button type="button" disabled={!!busy[user.id] || (pins[user.id]||"").length!==4} onClick={()=>savePin(user)}>{busy[user.id]?"Guardando…":user.pin_enabled?"Cambiar PIN":"Asignar PIN"}</button></div>}
    </article>)}</div>
    <p className="module-warning">Cada empleado debe tener su propio PIN. No compartan códigos. Después de varios intentos incorrectos, el acceso se bloquea temporalmente.</p>
  </section>;
}
