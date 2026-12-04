import { Navigate, Outlet } from 'react-router-dom'
import { useAuth, type Role } from './auth-context'

export function ProtectedRoute({ role }: { role?: Role }) {
  const { loading, session, profile } = useAuth()
  if (loading) return <p className="p-6">Cargando…</p>
  if (!session) return <Navigate to="/login" replace />
  if (!profile) return <p className="p-6">Tu usuario no tiene perfil. Avisa a la administradora.</p>
  if (role && profile.role !== role) return <Navigate to="/" replace />
  return <Outlet />
}