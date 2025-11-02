// frontend/src/services/menuService.ts
import { http } from "../api/client";

export type MenuItem = { label: string; path: string };

export async function fetchMenu() {
  return http.get<{ menu: MenuItem[] }>("/api/menu");
}
