import React, { useEffect, useState } from "react";
import { createMenu, updateMenu, MenuItemDTO } from "../services/menuService";

type Props = {
  initial?: MenuItemDTO;
  onSaved?: () => void;
};

export default function MenuForm({ initial, onSaved }: Props) {
  const [name, setName] = useState(initial?.name || "");
  const isEdit = Boolean(initial?.id);

  useEffect(() => {
    setName(initial?.name || "");
  }, [initial]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isEdit && initial?.id) {
        await updateMenu(initial.id, { ...initial, name });
      } else {
        await createMenu({ name });
      }
      onSaved?.();
      setName("");
    } catch (err) {
      console.error(err);
      alert("Error guardando");
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ marginBottom: 16 }}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nombre del menú"
        required
      />
      <button type="submit" style={{ marginLeft: 8 }}>
        {isEdit ? "Guardar" : "Crear"}
      </button>
    </form>
  );
}