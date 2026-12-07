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
import { CalendarPage } from '@/modules/agenda/calendar/CalendarPage'
import { NewAppointmentPage } from '@/modules/agenda/appointments/NewAppointmentPage'
import { ResetPasswordPage } from '@/core/auth/ResetPasswordPage'
import { ClientsPage } from '@/modules/patients/clients/ClientsPage'
import { ClientDetailPage } from '@/modules/patients/clients/ClientDetailPage'

function Home() {
  const { profile } = useAuth()
  return <Navigate to={profile?.role === 'admin' ? '/agenda' : '/mi-agenda'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

{/* Cualquier usuario con sesión */}
<Route element={<ProtectedRoute />}>
  <Route path="/" element={<Home />} />
  <Route path="/restablecer" element={<ResetPasswordPage />} />
  <Route element={<AppLayout />}>
    <Route path="/citas/nueva" element={<NewAppointmentPage />} />
    <Route path="/clientes" element={<ClientsPage />} />
    <Route path="/clientes/:id" element={<ClientDetailPage />} />
  </Route>
</Route>

      {/* Solo administradora */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<AppLayout />}>
          <Route path="/agenda" element={<CalendarPage />} />
          <Route path="/sedes" element={<LocationsPage />} />
          <Route path="/consultorios" element={<SpacesPage />} />
          <Route path="/terapias" element={<ServicesPage />} />
          <Route path="/terapeutas" element={<TherapistsPage />} />
          <Route path="/terapeutas/:id" element={<TherapistDetailPage />} />
        </Route>
      </Route>

      {/* Solo terapeutas */}
      <Route element={<ProtectedRoute role="therapist" />}>
        <Route element={<AppLayout />}>
          <Route path="/mi-agenda" element={<CalendarPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}