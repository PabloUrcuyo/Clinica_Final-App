import { useState } from 'react'
import { SimpleTable } from '../components/SimpleTable'
import { useCrud } from '../api/useCrud'

type Item = { id: string | number; pacienteId: string; diagnostico: string; tratamiento: string; fecha: string }
export default function HistorialClinico() {
  const { items, loading, error, create, update, remove } = useCrud<Item>('historiales')
  const [form, setForm] = useState<Partial<Item>>({})
  const [editing, setEditing] = useState<Item | null>(null)

  const submit = async () => {
    if (editing) { await update(editing.id, form); setEditing(null); setForm({}); }
    else { await create(form); setForm({}); }
  }

  if (loading) return <p className='p-4'>Cargando...</p>
  if (error) return <p className='p-4 text-red-600'>{error}</p>

  return (<div className='p-4 space-y-6'>
    <h1 className='text-2xl font-semibold'>HistorialClinico</h1>
    <div className='border rounded-2xl p-4 bg-white'>
      <label className='block text-sm mb-1'>Paciente ID</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['pacienteId'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'pacienteId': e.target.value}))} />
      <label className='block text-sm mb-1'>Diagnóstico</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['diagnostico'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'diagnostico': e.target.value}))} />
      <label className='block text-sm mb-1'>Tratamiento</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['tratamiento'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'tratamiento': e.target.value}))} />
      <label className='block text-sm mb-1'>Fecha</label>
      <input className='w-full border rounded-xl p-2 mb-3' value={(form['fecha'] as string) ?? ''} onChange={(e)=>setForm((f)=>({...f, 'fecha': e.target.value}))} />
      <div className='flex gap-2'>
        <button className='border rounded-xl px-3 py-2' onClick={submit}>{editing ? 'Guardar' : 'Crear'}</button>
        {editing && <button className='border rounded-xl px-3 py-2' onClick={()=>{setEditing(null); setForm({})}}>Cancelar</button>}
      </div>
    </div>
    <SimpleTable
      columns={[{ key:'id', header:'ID' }, { key: 'pacienteId', header: 'Paciente ID' }, { key: 'diagnostico', header: 'Diagnóstico' }, { key: 'tratamiento', header: 'Tratamiento' }, { key: 'fecha', header: 'Fecha' }] as any}
      data={items as any}
      onEdit={(row:any)=>{ setEditing(row); setForm(row); }}
      onDelete={(row:any)=>remove(row.id)}
    />
  </div>)
}