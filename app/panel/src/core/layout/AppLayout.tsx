import { Outlet } from 'react-router-dom'
import { useAuth, type Role } from '@/core/auth/auth-context'
import { Button } from '@/core/ui/Button'
import { StaggeredMenu } from './StaggeredMenu'

const menus: Record<Role, { label: string; link: string }[]> = {
  admin: [
    { label: 'Agenda', link: '/agenda' },
    { label: 'Clientes', link: '/clientes' },
    { label: 'Sedes', link: '/sedes' },
    { label: 'Consultorios', link: '/consultorios' },
    { label: 'Terapias', link: '/terapias' },
    { label: 'Terapeutas', link: '/terapeutas' },
    { label: 'Contraseña', link: '/restablecer' },
  ],
  therapist: [
    { label: 'Mi agenda', link: '/mi-agenda' },
    { label: 'Clientes', link: '/clientes' },
    { label: 'Contraseña', link: '/restablecer' },
  ],
}

export function AppLayout() {
  const { profile, signOut } = useAuth()
  const items = (profile ? menus[profile.role] : []).map((i) => ({
    ...i,
    ariaLabel: `Ir a ${i.label}`,
  }))
  const oscuro = window.matchMedia('(prefers-color-scheme: dark)').matches

  return (
    <div className="min-h-screen">
      <StaggeredMenu
        isFixed
        position="right"
        items={items}
        displaySocials={false}
        displayItemNumbering={false}
        logoText="WellDesk"
        menuButtonColor={oscuro ? '#fff' : '#111'}
        openMenuButtonColor="#111"
        colors={['#4ade80', '#166534']}
        accentColor="#166534"
        footer={
          <div className="sm-footer">
            <p>{profile?.full_name}</p>
            <Button variant="secondary" onClick={signOut}>Cerrar sesión</Button>
          </div>
        }
      />
      <main className="mx-auto max-w-5xl p-4 pt-24">
        <Outlet />
      </main>
    </div>
  )
}