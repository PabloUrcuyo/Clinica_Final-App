import { useState } from 'react'
import { SimpleTable } from '../components/SimpleTable'
import { useCrud } from '../api/useCrud'

type Item = { id: string | number; numero: string; estado: string; piso: string }
export default function Habitaciones() {
  const { items, loading, error, create, update, remove } = useCrud<Item>('habitaciones')
  const [form, setForm] = useState<Partial<Item>>({})
  const [editing, setEditing] = useState<Item | null>(null)

  const submit = async () => {
    if (editing) { await update(editing.id, form); setEditing(null); setForm({}); }
    else { await create(form); setForm({}); }
  }

  if (loading) return <p className='p-4'>Cargando...</p>
  if (error) return <p className='p-4 text-red-600'>{error}</p>

  return (<div className='p-4 space-y-6'>
    <h1 className='text-2xl font-semibold'>Habitaciones</h1>
    <div className='border rounded-2xl p-4 bg-white'>
      <label className='block text-sm mb-1'>Número</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['numero'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'numero': e.target.value}))} />
      <label className='block text-sm mb-1'>Estado</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['estado'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'estado': e.target.value}))} />
      <label className='block text-sm mb-1'>Piso</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['piso'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'piso': e.target.value}))} />
      <div className='flex gap-2'>
        <button className='border rounded-xl px-3 py-2' onClick={submit}>{editing ? 'Guardar' : 'Crear'}</button>
        {editing && <button className='border rounded-xl px-3 py-2' onClick={()=>{setEditing(null); setForm({})}}>Cancelar</button>}
      </div>
    </div>
    <SimpleTable
      columns={[{ key:'id', header:'ID' }, { key: 'numero', header: 'Número' }, { key: 'estado', header: 'Estado' }, { key: 'piso', header: 'Piso' }] as any}
      data={items as any}
      onEdit={(row:any)=>{ setEditing(row); setForm(row); }}
      onDelete={(row:any)=>remove(row.id)}
    />
  </div>)
}