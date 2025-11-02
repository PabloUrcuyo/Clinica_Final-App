// frontend/src/services/products.ts
import { http } from "../api/client";

export type ProductRow = {
  id: string;
  name: string;
  brand: string | null;
  price: string;
  stock: string;
};

export async function fetchProducts() {
  return http.get<ProductRow[]>("/api/products");
}
