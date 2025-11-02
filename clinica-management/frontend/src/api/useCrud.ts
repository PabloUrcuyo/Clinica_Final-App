import { useEffect, useState } from 'react'
import { api } from './client'

export function useCrud<T>(resource: string) {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const list = async () => {
    try {
      setLoading(true)
      const { data } = await api.get(`/${resource}`)
      setItems(data)
    } catch (e: any) {
      setError(e?.message || 'Error')
    } finally {
      setLoading(false)
    }
  }

  const create = async (payload: Partial<T>) => { const { data } = await api.post(`/${resource}`, payload); await list(); return data }
  const update = async (id: string | number, payload: Partial<T>) => { const { data } = await api.put(`/${resource}/${id}`, payload); await list(); return data }
  const remove = async (id: string | number) => { const { data } = await api.delete(`/${resource}/${id}`); await list(); return data }

  useEffect(() => { list() }, [])

  return { items, loading, error, list, create, update, remove }
}
