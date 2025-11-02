import React from 'react'
import { auth } from '../store/auth'

type Col<T> = { key: keyof T; header: string }

export function SimpleTable<T extends { id: string | number }>({ columns, data, onEdit, onDelete }:
  { columns: Col<T>[]; data: T[]; onEdit?: (row: T) => void; onDelete?: (row: T) => void }) {
  return (
    <div className="overflow-auto border rounded-xl">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100">
          <tr>
            {columns.map((c) => <th key={String(c.key)} className="text-left p-2">{c.header}</th>)}
            {(onEdit || onDelete) && <th className="p-2">Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row.id)} className="odd:bg-white even:bg-gray-50">
              {columns.map((c) => <td key={String(c.key)} className="p-2">{String(row[c.key])}</td>)}
              {(onEdit || onDelete) && (
                <td className="p-2">
                  {onEdit && auth.canUpdate() && <button className="px-2 py-1 border rounded-lg mr-2" onClick={() => onEdit(row)}>Editar</button>}
                  {onDelete && auth.canDelete() && <button className="px-2 py-1 border rounded-lg bg-red-500 text-white" onClick={() => onDelete(row)}>Eliminar</button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
