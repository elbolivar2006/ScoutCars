const AUTH_API = 'http://localhost:8081/api/v1';
const CATALOGO_API = 'http://localhost:8082/api/v1';

export function getSession() {
  const raw = localStorage.getItem('scoutcars_session');
  return raw ? JSON.parse(raw) : null;
}

export function saveSession(authResponse) {
  localStorage.setItem('scoutcars_session', JSON.stringify(authResponse));
}

export function clearSession() {
  localStorage.removeItem('scoutcars_session');
}

async function renovarToken() {
  const session = getSession();
  if (!session?.refreshToken) return null;

  const res = await fetch(`${AUTH_API}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });

  if (!res.ok) {
    clearSession();
    return null;
  }

  const nuevaSesion = await res.json();
  saveSession(nuevaSesion);
  return nuevaSesion.accessToken;
}

export async function apiFetch(url, options = {}) {
  const session = getSession();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  let response = await fetch(url, { ...options, headers });

  // Si el Access Token expiró (401/403), intenta renovarlo automáticamente con el Refresh Token
  if ((response.status === 401 || response.status === 403) && session?.refreshToken) {
    const nuevoToken = await renovarToken();
    if (nuevoToken) {
      headers.Authorization = `Bearer ${nuevoToken}`;
      response = await fetch(url, { ...options, headers });
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Error HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

// Endpoints de Autenticación y Usuarios
export const authApi = {
  login: (correo, password) =>
    apiFetch(`${AUTH_API}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ correo, password }),
    }),
  register: (datos) =>
    apiFetch(`${AUTH_API}/auth/register`, {
      method: 'POST',
      body: JSON.stringify(datos),
    }),
  me: () => apiFetch(`${AUTH_API}/auth/me`),
  listarUsuarios: () => apiFetch(`${AUTH_API}/usuarios`),
  crearUsuario: (datos) =>
    apiFetch(`${AUTH_API}/usuarios`, {
      method: 'POST',
      body: JSON.stringify(datos),
    }),
  actualizarUsuario: (id, datos) =>
    apiFetch(`${AUTH_API}/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    }),
  eliminarUsuario: (id) =>
    apiFetch(`${AUTH_API}/usuarios/${id}`, { method: 'DELETE' }),
};

// Endpoints de Catálogo, Categorías y Boletas
export const catalogoApi = {
  listarProductos: () => apiFetch(`${CATALOGO_API}/productos`),
  listarCriticos: () => apiFetch(`${CATALOGO_API}/productos/criticos`),
  crearProducto: (datos) =>
    apiFetch(`${CATALOGO_API}/productos`, {
      method: 'POST',
      body: JSON.stringify(datos),
    }),
  actualizarProducto: (id, datos) =>
    apiFetch(`${CATALOGO_API}/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    }),
  eliminarProducto: (id) =>
    apiFetch(`${CATALOGO_API}/productos/${id}`, { method: 'DELETE' }),
  listarCategorias: () => apiFetch(`${CATALOGO_API}/categorias`),
  generarCompra: (compra) =>
    apiFetch(`${CATALOGO_API}/boletas`, {
      method: 'POST',
      body: JSON.stringify(compra),
    }),
  listarBoletas: () => apiFetch(`${CATALOGO_API}/boletas`),
  misCompras: () => apiFetch(`${CATALOGO_API}/boletas/mis-compras`),
};