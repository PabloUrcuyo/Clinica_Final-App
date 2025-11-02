// frontend/src/api/client.ts

const baseURL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "") || "http://localhost:3000";

type PlainHeaders = Record<string, string>;
function toPlainHeaders(h?: HeadersInit): PlainHeaders {
  if (!h) return {};
  if (h instanceof Headers) return Object.fromEntries(h.entries()) as PlainHeaders;
  if (Array.isArray(h))     return Object.fromEntries(h) as PlainHeaders;
  return h as Record<string, string>;
}

function authHeader(): PlainHeaders {
  const token = localStorage.getItem("token");        // debe venir con "Bearer ..."
  return token ? { Authorization: token } : {};
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    ...authHeader(),
    ...toPlainHeaders(options.headers),
  } as Record<string, string>;

  const resp = await fetch(baseURL + url, { ...options, headers });
  const text = await resp.text();

  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text as any; }

  if (!resp.ok) {
    // Si es error de autenticación, limpiar token y recargar
    if (resp.status === 401) {
      localStorage.removeItem("token");
      localStorage.setItem("auth-event", "session-expired");
      window.location.reload();
      return Promise.reject(new Error("Sesión expirada"));
    }
    
    const msg = (data && (data.error || data.message)) || resp.statusText;
    throw new Error(msg);
  }
  return data as T;
}

export const http = {
  get:   <T>(url: string)             => request<T>(url),
  post:  <T>(url: string, body?: any) => request<T>(url, { method: "POST",  body: JSON.stringify(body ?? {}) }),
  put:   <T>(url: string, body?: any) => request<T>(url, { method: "PUT",   body: JSON.stringify(body ?? {}) }),
  patch: <T>(url: string, body?: any) => request<T>(url, { method: "PATCH", body: JSON.stringify(body ?? {}) }),
  del:   <T>(url: string)             => request<T>(url, { method: "DELETE" }),
};
