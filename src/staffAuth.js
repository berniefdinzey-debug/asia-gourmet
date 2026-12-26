const SUPABASE_URL = "https://rqlohmelantgvjoixzgu.supabase.co";
const SUPABASE_KEY = "sb_publishable_gg0illZFf1019m_rUkEsMw_jE8yGN5_";
const AUTH_URL = `${SUPABASE_URL}/functions/v1/staff-pin-auth`;

async function callAuth(payload, token) {
  const response = await fetch(AUTH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_KEY,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "No se pudo completar el acceso.");
  return result;
}

export const loginWithStaffPin = (pin) => callAuth({ action: "login", pin });
export const loginWithPassword = (username, password) =>
  callAuth({ action: "password_login", username, password });
export const assignStaffPin = (token, userId, pin) =>
  callAuth({ action: "set_pin", user_id: userId, pin }, token);

export const listStaffUsers = (token) => callAuth({ action: "list_users" }, token);

const OPERATIONS_URL = `${SUPABASE_URL}/functions/v1/restaurant-operations-preview`;
export async function callRestaurantOperation(token, payload) {
  const response = await fetch(OPERATIONS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "No se pudo completar la operación.");
  return result;
}

export async function callPublicRestaurantOperation(payload) {
  const response = await fetch(OPERATIONS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY }, body: JSON.stringify(payload) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'No se pudo completar la solicitud.');
  return result;
}

const INVENTORY_URL = `${SUPABASE_URL}/functions/v1/inventory-operations`;
export async function callInventoryOperation(token, payload) {
  const response = await fetch(INVENTORY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "No se pudo completar la operación de inventario.");
  return result;
}

const HR_URL = `${SUPABASE_URL}/functions/v1/human-resources`;
export async function callHumanResourcesOperation(token, payload) {
  const response = await fetch(HR_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "No se pudo completar la operación de Recursos Humanos.");
  return result;
}

const BUSINESS_PLUS_URL = `${SUPABASE_URL}/functions/v1/business-plus`;
export async function callBusinessPlusOperation(token,payload){
 const response=await fetch(BUSINESS_PLUS_URL,{method:"POST",headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY,Authorization:`Bearer ${token}`},body:JSON.stringify(payload)});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(result.error||"No se pudo completar la operación administrativa.");
 return result;
}


const STAFF_USER_ADMIN_URL = `${SUPABASE_URL}/functions/v1/staff-user-admin`;
export async function createStaffUser(token, user) {
  const response = await fetch(STAFF_USER_ADMIN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
    body: JSON.stringify(user),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "No se pudo registrar el usuario.");
  return result;
}
