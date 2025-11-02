import { useState } from 'react'
import { SimpleTable } from '../components/SimpleTable'
import { useCrud } from '../api/useCrud'
import { auth } from '../store/auth'

type Item = { id: string | number; nombre: string; puesto: string; especialidad: string }
export default function Empleados() {
  const { items, loading, error, create, update, remove } = useCrud<Item>('empleados')
  const [form, setForm] = useState<Partial<Item>>({})
  const [editing, setEditing] = useState<Item | null>(null)

  const submit = async () => {
    if (editing) { await update(editing.id, form); setEditing(null); setForm({}); }
    else { await create(form); setForm({}); }
  }

  if (loading) return <p className='p-4'>Cargando...</p>
  if (error) return <p className='p-4 text-red-600'>{error}</p>

  return (<div className='p-4 space-y-6'>
    <h1 className='text-2xl font-semibold'>Empleados</h1>
    <div className='border rounded-2xl p-4 bg-white'>
      <label className='block text-sm mb-1'>Nombre</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['nombre'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'nombre': e.target.value}))} />
      <label className='block text-sm mb-1'>Puesto</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['puesto'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'puesto': e.target.value}))} />
      <label className='block text-sm mb-1'>Especialidad</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['especialidad'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'especialidad': e.target.value}))} />
      <div className='flex gap-2'>
        {auth.canCreate() && !editing && <button className='border rounded-xl px-3 py-2' onClick={submit}>Crear</button>}
        {auth.canUpdate() && editing && <button className='border rounded-xl px-3 py-2' onClick={submit}>Guardar</button>}
        {editing && <button className='border rounded-xl px-3 py-2' onClick={()=>{setEditing(null); setForm({})}}>Cancelar</button>}
      </div>
    </div>
    <SimpleTable
      columns={[{ key:'id', header:'ID' }, { key: 'nombre', header: 'Nombre' }, { key: 'puesto', header: 'Puesto' }, { key: 'especialidad', header: 'Especialidad' }] as any}
      data={items as any}
      onEdit={(row:any)=>{ setEditing(row); setForm(row); }}
      onDelete={(row:any)=>remove(row.id)}
    />
  </div>)
}