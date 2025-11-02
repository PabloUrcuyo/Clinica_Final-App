import { NavLink } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '../store/auth'
import { api } from '../api/client'
import { Menu, LogOut } from 'lucide-react'

export default function DynamicMenu() {
  const { user, menu, setMenu, logout } = useAuthStore()

  useEffect(() => {
    api.get('/me/menu').then((res) => setMenu(res.data)).catch(() => {
      const perms = user?.permissions || []
      const can = (p: string) => perms.includes(p)
      const items = [
        can('view:dashboard') && { label: 'Dashboard', path: '/' },
        can('crud:pacientes') && { label: 'Pacientes', path: '/pacientes' },
        can('crud:medicamentos') && { label: 'Medicamentos', path: '/medicamentos' },
        can('crud:empleados') && { label: 'Empleados', path: '/empleados' },
        can('crud:habitaciones') && { label: 'Habitaciones', path: '/habitaciones' },
        can('crud:historial') && { label: 'Historial Clínico', path: '/historial' },
      ].filter(Boolean) as any[]
      setMenu(items)
    })
  }, [setMenu, user])

  return (
    <aside className="w-64 shrink-0 p-4 border-r bg-white">
      <div className="flex items-center gap-2 mb-6">
        <Menu />
        <h2 className="text-lg font-semibold">Menú</h2>
      </div>
      <nav className="flex flex-col gap-2">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `rounded-xl px-3 py-2 border ${isActive ? 'bg-gray-100' : 'bg-white'}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <button onClick={logout} className="mt-6 rounded-xl px-3 py-2 border w-full">
        <span className="inline-flex items-center gap-2"><LogOut size={16}/> Cerrar sesión</span>
      </button>
    </aside>
  )
}
