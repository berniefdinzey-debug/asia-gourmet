import React, { useState } from "react";
import { loginWithStaffPin, loginWithPassword } from "./staffAuth";

export default function StaffAccess({ onLogin, onBack }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function submitPin(value = pin) {
    if (value.length !== 4 || busy) return;
    setBusy(true); setError("");
    try { const session = await loginWithStaffPin(value); if (!session?.user || !session?.token) throw new Error("El acceso fue validado, pero no se recibió la sesión completa."); onLogin({ ...session.user, token: session.token, expires_at: session.expires_at }); }
    catch (e) { setError(e.message); setPin(""); }
    finally { setBusy(false); }
  }
  async function submitPassword(e) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setError("");
    try { const session = await loginWithPassword(username, password); if (!session?.user || !session?.token) throw new Error("El acceso fue validado, pero no se recibió la sesión completa."); onLogin({ ...session.user, token: session.token, expires_at: session.expires_at }); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  function addDigit(digit) {
    if (busy || pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) submitPin(next);
  }
  return <main className="staff-access">
    <section className="staff-access-card">
      <div className="staff-access-brand"><span>AG</span><div><b>ASIA GOURMET</b><small>BY WU · ACCESO DE PERSONAL</small></div></div>
      <h1>Acceso rápido</h1>
      <p>Introduce tu PIN personal de cuatro números.</p>
      <div className="staff-pin-dots" aria-label={`${pin.length} de 4 números`}>
        {[0,1,2,3].map(i=><span key={i} className={pin.length>i?"filled":""}/>)}
      </div>
      <div className="staff-pin-keypad">
        {["1","2","3","4","5","6","7","8","9","borrar","0","⌫"].map(key=><button type="button" key={key} disabled={busy} onClick={()=>key==="borrar"?setPin(""):key==="⌫"?setPin(v=>v.slice(0,-1)):addDigit(key)}>{key==="borrar"?"Borrar":key}</button>)}
      </div>
      {error && <div className="staff-access-error" role="alert">{error}</div>}
      <button className="staff-access-back" type="button" onClick={onBack}>Volver al sitio público</button>
      <button className="staff-access-password-toggle" type="button" onClick={()=>setShowPassword(v=>!v)}>{showPassword ? "Ocultar acceso con contraseña" : "Acceso administrativo con usuario y contraseña"}</button>
      {showPassword && <form className="staff-password-form" onSubmit={submitPassword}>
        <label>Usuario<input autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required/></label>
        <label>Contraseña<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
        <button type="submit" disabled={busy}>{busy?"Verificando…":"Iniciar sesión"}</button>
      </form>}
      {busy && <small className="staff-access-wait">Verificando acceso…</small>}
    </section>
  </main>;
}
