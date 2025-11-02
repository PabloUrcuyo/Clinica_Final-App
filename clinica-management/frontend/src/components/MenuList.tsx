// frontend/src/components/MenuList.tsx
import { useEffect, useState } from "react";
import { fetchMenu, MenuItem } from "../services/menuService";

export default function MenuList() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetchMenu().then(r => setItems(r.menu)).catch(e => setErr(String(e)));
  }, []);

  if (err) return <div>Error: {err}</div>;
  return (
    <ul>
      {items.map((m) => (
        <li key={m.path}>
          <a href={m.path}>{m.label}</a>
        </li>
      ))}
    </ul>
  );
}
