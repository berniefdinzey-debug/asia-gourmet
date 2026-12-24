import React, { useEffect, useState } from "react";
import { assignStaffPin, listStaffUsers } from "./staffAuth";

export default function StaffPinAdmin({ authUser }) {
  const [staff, setStaff] = useState([]);
  const [pins, setPins] = useState({});
  const [busy, setBusy] = useState({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    setError("");
    try {
      const result = await listStaffUsers(authUser.token);
      setStaff(result.users || []);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { refresh(); }, []);
  async function savePin(user) {
    const pin = pins[user.id] || "";
    if (!/^\d{4}$/.test(pin)) { setError("El PIN debe tener exactamente cuatro números."); return; }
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
    <div className="panel-head"><div><span className="tag">ACCESO DEL PERSONAL</span><h2>Usuarios y PIN rápido</h2><p>Asigna un código único de cuatro dígitos a cada empleado activo. El PIN no se muestra después de guardarlo.</p></div></div>
    {error && <p className="staff-access-error" role="alert">{error}</p>}
    {notice && <p className="staff-pin-success">{notice}</p>}
    <div className="staff-pin-list">{staff.map(user=><article className="staff-pin-row" key={user.id}>
      <div><b>{user.display_name}</b><span>{user.role} · {user.username}</span><small>{user.is_active ? "Activo" : "Inactivo"} · {user.pin_enabled ? "PIN configurado" : "Sin PIN"}</small></div>
      {user.is_active && <div className="staff-pin-set"><input aria-label={"Nuevo PIN para "+user.display_name} type="password" inputMode="numeric" maxLength={4} placeholder="4 números" value={pins[user.id]||""} onChange={e=>setPins(old=>({...old,[user.id]:e.target.value.replace(/\D/g,"").slice(0,4)}))}/><button type="button" disabled={!!busy[user.id] || (pins[user.id]||"").length!==4} onClick={()=>savePin(user)}>{busy[user.id]?"Guardando…":user.pin_enabled?"Cambiar PIN":"Asignar PIN"}</button></div>}
    </article>)}</div>
    <p className="module-warning">Por seguridad, cada empleado debe tener su propio PIN. No compartan códigos. Después de varios intentos incorrectos desde el mismo equipo, el acceso se bloquea temporalmente.</p>
  </section>;
}
