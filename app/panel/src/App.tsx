import { Navigate, Route, Routes } from 'react-router-dom'
import { Login } from '@/core/auth/Login'
import { ProtectedRoute } from '@/core/auth/ProtectedRoute'
import { useAuth } from '@/core/auth/auth-context'
import { AppLayout } from '@/core/layout/AppLayout'
import { Button } from '@/core/ui/Button'
import { useToast } from '@/core/ui/toast-context'
import { LocationsPage } from '@/modules/team/locations/LocationsPage'

function Home() {
  const { profile } = useAuth()
  return <Navigate to={profile?.role === 'admin' ? '/agenda' : '/mi-agenda'} replace />
}

function Placeholder({ title }: { title: string }) {
  const { profile } = useAuth()
  const aviso = useToast()
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p>Hola, {profile?.full_name}</p>
      {/* Botones temporales de prueba: bórralos después */}
      <div className="flex gap-2">
        <Button onClick={() => aviso('Funciona')}>Probar aviso</Button>
        <Button variant="danger" onClick={() => aviso('Algo falló', 'error')}>Probar error</Button>
      </div>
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
        <Route element={<AppLayout />}>
          <Route path="/agenda" element={<Placeholder title="Agenda (administradora)" />} />
          <Route path="/sedes" element={<LocationsPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="therapist" />}>
        <Route element={<AppLayout />}>
          <Route path="/mi-agenda" element={<Placeholder title="Mi agenda (terapeuta)" />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    
  )
}