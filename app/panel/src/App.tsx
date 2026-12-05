import { Navigate, Route, Routes } from 'react-router-dom'
import { Login } from '@/core/auth/Login'
import { ProtectedRoute } from '@/core/auth/ProtectedRoute'
import { useAuth } from '@/core/auth/auth-context'
import { AppLayout } from '@/core/layout/AppLayout'
import { LocationsPage } from '@/modules/team/locations/LocationsPage'
import { SpacesPage } from '@/modules/team/spaces/SpacesPages'
import { ServicesPage } from '@/modules/team/services/ServicesPages'
import { TherapistsPage } from '@/modules/team/therapists/TherapistsPage'
import { TherapistDetailPage } from '@/modules/team/therapists/TherapistDetailPage'

function Home() {
  const { profile } = useAuth()
  return <Navigate to={profile?.role === 'admin' ? '/agenda' : '/mi-agenda'} replace />
}

function Placeholder({ title }: { title: string }) {
  const { profile } = useAuth()
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p>Hola, {profile?.full_name}</p>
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
          <Route path="/consultorios" element={<SpacesPage />} />
          <Route path="/terapias" element={<ServicesPage />} />
          <Route path="/terapeutas" element={<TherapistsPage />} />
          <Route path="/terapeutas/:id" element={<TherapistDetailPage />} />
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