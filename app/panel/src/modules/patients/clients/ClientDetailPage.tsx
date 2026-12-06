import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '@/core/auth/auth-context'
import { ClientNotes } from './ClientNotes'
import { getClient, listClientAppointments, listSources } from './clients-api'

const ESTADOS: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
  no_show: 'No asistió',
}

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const fecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

export function ClientDetailPage() {
  const { id = '' } = useParams()
  const { profile } = useAuth()

  const cliente = useQuery({ queryKey: ['client', id], queryFn: () => getClient(id) })
  const citas = useQuery({ queryKey: ['client-appointments', id], queryFn: () => listClientAppointments(id) })
  const origenes = useQuery({ queryKey: ['sources-all'], queryFn: listSources })

  if (cliente.isPending) return <p>Cargando…</p>
  if (!cliente.data) return <p>No se encontró a este cliente.</p>

  const c = cliente.data
  const origen = origenes.data?.find((o) => o.id === c.source_id)?.label

  return (
    <div className="space-y-6">
      <Link to="/clientes" className="text-sm underline">← Volver a clientes</Link>
      <h1 className="text-xl font-semibold">{c.full_name}</h1>

      <section className="space-y-1">
        <h2 className="font-medium">Contacto</h2>
        <p>Teléfono: {c.phone ?? 'Sin registrar'}</p>
        <p>Correo: {c.email ?? 'Sin registrar'}</p>
        {c.instagram_handle && <p>Instagram: {c.instagram_handle}</p>}
        <p>Origen de la venta: {origen ?? 'Sin especificar'}</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-medium">Historial de citas</h2>
        {citas.isPending && <p>Cargando…</p>}
        {citas.data?.length === 0 && <p>Todavía no tiene citas.</p>}
        <ul className="space-y-2">
          {citas.data?.map((cita) => (
            <li key={cita.id} className="rounded border p-3">
              <p className="font-medium">{fecha.format(new Date(cita.starts_at))}</p>
              <p className="text-sm opacity-70">
                {cita.core_services?.name} · {cita.core_spaces?.name} ·{' '}
                {cita.core_therapists?.core_profiles?.full_name ?? 'Sin nombre'}
              </p>
              <p className="text-sm">
                {ESTADOS[cita.status] ?? cita.status} · {pesos.format(cita.price_at_booking)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {profile?.role === 'therapist' ? (
        <ClientNotes
          clientId={id}
          citas={(citas.data ?? []).map((cita) => ({ id: cita.id, starts_at: cita.starts_at }))}
        />
      ) : (
        <section className="space-y-1 rounded border p-3">
          <h2 className="font-medium">Notas de seguimiento</h2>
          <p className="text-sm opacity-70">
            Las notas clínicas son privadas: solo las ve el terapeuta que las escribió.
          </p>
        </section>
      )}
    </div>
  )
}