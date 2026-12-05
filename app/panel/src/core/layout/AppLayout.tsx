import { NavLink, Outlet } from 'react-router-dom'
import { useAuth, type Role } from '@/core/auth/auth-context'

// Para agregar una pantalla al menú, solo agregas una línea aquí
const menus: Record<Role, { to: string; label: string }[]> = {
  admin: [{ to: '/agenda', label: 'Agenda' }, { to: '/sedes', label: 'Sedes' },{ to: '/consultorios', label: 'Consultorios' }, { to: '/terapias', label: 'Terapias' },
    { to: '/terapeutas', label: 'Terapeutas' },
  ],
  therapist: [{ to: '/mi-agenda', label: 'Mi agenda' }],
}

export function AppLayout() {
  const { profile, signOut } = useAuth()
  const items = profile ? menus[profile.role] : []

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded px-4 py-3 min-h-11 ${isActive ? 'bg-green-800 text-white' : 'hover:bg-gray-500/10'}`

  return (
    <div className="min-h-screen md:flex">
      {/* Computadora: menú lateral */}
      <aside className="hidden md:flex md:w-60 flex-col gap-2 border-r p-4">
        <h1 className="mb-4 text-xl font-semibold">WellDesk</h1>
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} className={linkClass}>{i.label}</NavLink>
        ))}
        <div className="mt-auto space-y-2">
          <p className="text-sm">{profile?.full_name}</p>
          <button onClick={signOut} className="w-full min-h-11 rounded border px-4 py-2">
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Contenido de cada pantalla */}
      <main className="flex-1 p-4 pb-24 md:pb-4">
        <Outlet />
      </main>

      {/* Celular: menú inferior */}
      <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t bg-white text-gray-900 md:hidden">
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} className={linkClass}>{i.label}</NavLink>
        ))}
        <button onClick={signOut} className="min-h-11 px-4 py-3">Salir</button>
      </nav>
    </div>
  )
}