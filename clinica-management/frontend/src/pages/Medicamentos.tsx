// frontend/src/pages/Medicamentos.tsx
import { useEffect, useState } from "react";
import { fetchProducts, ProductRow } from "../services/products";

export default function Medicamentos() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetchProducts().then(setRows).catch(e => setErr(String(e)));
  }, []);

  if (err) return <div>Error: {err}</div>;
  return (
    <div style={{ padding: 24 }}>
      <h2>Productos</h2>
      <table>
        <thead>
          <tr><th>Nombre</th><th>Marca</th><th>Precio</th><th>Stock</th></tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.brand}</td>
              <td>{r.price}</td>
              <td>{r.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
