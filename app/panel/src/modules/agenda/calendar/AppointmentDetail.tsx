import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { useToast } from '@/core/ui/toast-context'
import { mensajeDeError } from '../appointments/appointments-api'
import { updateAppointmentStatus, type Cita, type EstadoCita } from './calendar-api'
import { COLOR_DESCONOCIDO, ESTADOS } from './estados'

// Qué botones se ofrecen según el estado actual
const ACCIONES: Record<string, { estado: EstadoCita; label: string; peligro?: boolean }[]> = {
  pending: [
    { estado: 'confirmed', label: 'Confirmar' },
    { estado: 'cancelled', label: 'Cancelar cita', peligro: true },
  ],
  confirmed: [
    { estado: 'completed', label: 'Marcar como completada' },
    { estado: 'no_show', label: 'No asistió' },
    { estado: 'cancelled', label: 'Cancelar cita', peligro: true },
  ],
  completed: [],
  no_show: [],
  cancelled: [{ estado: 'pending', label: 'Reactivar' }],
}

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const fechaLarga = new Intl.DateTimeFormat('es-MX', { dateStyle: 'full' })
const hora = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' })

type Props = { cita: Cita; esAdmin: boolean; alCerrar: () => void }

export function AppointmentDetail({ cita, esAdmin, alCerrar }: Props) {
  const aviso = useToast()
  const queryClient = useQueryClient()

  const cambiar = useMutation({
    mutationFn: (estado: EstadoCita) => updateAppointmentStatus(cita.id, estado),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      aviso('Estado actualizado')
    },
    onError: (e) => aviso(mensajeDeError(e), 'error'),
  })

  function pedirCambio(estado: EstadoCita) {
    if (estado === 'cancelled' && !window.confirm('¿Cancelar esta cita? El horario quedará libre.')) return
    cambiar.mutate(estado)
  }

  const inicio = new Date(cita.starts_at)
  const fin = new Date(cita.ends_at)
  const estado = ESTADOS[cita.status]

  return (
    <section className="space-y-3 rounded border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-medium">{cita.core_clients?.full_name ?? 'Sin cliente'}</h2>
          <p className="text-sm opacity-70">
            {cita.core_services?.name} · {cita.core_spaces?.name}
          </p>
        </div>
        <Button variant="secondary" onClick={alCerrar}>Cerrar</Button>
      </div>

      <p>
        {fechaLarga.format(inicio)}, de {hora.format(inicio)} a {hora.format(fin)}
      </p>
      {esAdmin && (
        <p>Terapeuta: {cita.core_therapists?.core_profiles?.full_name ?? 'Sin nombre'}</p>
      )}
      <p>Precio: {pesos.format(cita.price_at_booking)}</p>
      <p className="flex items-center gap-2">
        <span className="size-3 rounded-full" style={{ background: estado?.color ?? COLOR_DESCONOCIDO }} />
        {estado?.label ?? cita.status}
      </p>

      <div className="flex flex-wrap gap-2">
        {(ACCIONES[cita.status] ?? []).map((a) => (
          <Button
            key={a.estado}
            variant={a.peligro ? 'danger' : 'secondary'}
            disabled={cambiar.isPending}
            onClick={() => pedirCambio(a.estado)}
          >
            {a.label}
          </Button>
        ))}
      </div>
    </section>
  )
}