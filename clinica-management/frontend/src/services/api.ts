// frontend/src/services/api.ts
import { http } from "../api/client";

export function setAuthToken(token: string) {
  const bearer = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
  localStorage.setItem("token", bearer);
  
  // Notificar a otras pestañas del cambio de token
  localStorage.setItem("auth-event", Date.now().toString());
}

export function clearAuthToken() {
  localStorage.removeItem("token");
  localStorage.setItem("auth-event", "logout");
}

export async function login(username: string, password: string) {
  const response = await http.post<{
    token: string;
    user: { id: number; username: string; email: string; role: string };
    permissions: string[];
    role: string;
  }>("/api/auth/login", { username, password });
  
  setAuthToken(response.token);
  
  // Guardar información del usuario en el store de autenticación
  const userInfo = {
    id: response.user.id.toString(),
    username: response.user.username || response.user.email,
    role: response.role,
    permissions: response.permissions
  };
  
  return { ...response, userInfo };
}

export async function logout() {
  try {
    await http.post("/api/auth/logout");
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    clearAuthToken();
  }
}
