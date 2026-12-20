const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_CONFIGURED = Boolean(API_BASE_URL);

async function request(path, { method = 'GET', token, body } = {}) {
  if (!API_BASE_URL) throw new Error('La conexión con el servidor todavía no está configurada.');
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store'
    });
  } catch {
    throw new Error('No fue posible conectar con el servidor. Verifique la conexión e inténtelo de nuevo.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Error de conexión (${response.status}).`);
  return data;
}

export function apiLogin(username, password) {
  return request('/auth/login', { method: 'POST', body: { username, password } });
}
export function apiMe(token) {
  return request('/auth/me', { token });
}
export function apiLogout(token) {
  return request('/auth/logout', { method: 'POST', token });
}
