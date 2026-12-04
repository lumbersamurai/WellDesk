import { Navigate, Route, Routes } from 'react-router-dom'
import { Login } from '@/core/auth/Login'
import { ProtectedRoute } from '@/core/auth/ProtectedRoute'
import { useAuth } from '@/core/auth/auth-context'

function Home() {
  const { profile } = useAuth()
  return <Navigate to={profile?.role === 'admin' ? '/agenda' : '/mi-agenda'} replace />
}

function Placeholder({ title }: { title: string }) {
  const { profile, signOut } = useAuth()
  return (
    <div className="p-6 space-y-3">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p>Hola, {profile?.full_name}</p>
      <button className="border rounded px-4 py-2" onClick={signOut}>Cerrar sesión</button>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Home />} />
      </Route>
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/agenda" element={<Placeholder title="Agenda (administradora)" />} />
      </Route>
      <Route element={<ProtectedRoute role="therapist" />}>
        <Route path="/mi-agenda" element={<Placeholder title="Mi agenda (terapeuta)" />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}