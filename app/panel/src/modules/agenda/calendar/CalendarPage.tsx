import { useState } from 'react'
import './calendar.css'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import esLocale from '@fullcalendar/core/locales/es'
import type { DatesSetArg, EventClickArg, EventDropArg } from '@fullcalendar/core'
import { useAuth } from '@/core/auth/auth-context'
import { Select } from '@/core/ui/Select'
import { useToast } from '@/core/ui/toast-context'
import { mensajeDeError } from '../appointments/appointments-api'
import { AppointmentDetail } from './AppointmentDetail'
import { listAppointments, listTherapistOptions, moveAppointment } from './calendar-api'
import { COLOR_DESCONOCIDO, ESTADOS } from './estados'

export function CalendarPage() {
    const { profile } = useAuth()
    const esAdmin = profile?.role === 'admin'
    const navigate = useNavigate()
    const aviso = useToast()
    const queryClient = useQueryClient()

    const [rango, setRango] = useState<{ desde: string; hasta: string } | null>(null)
    const [terapeuta, setTerapeuta] = useState('')
    const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null)

    const terapeutas = useQuery({
        queryKey: ['therapist-options'],
        queryFn: listTherapistOptions,
        enabled: esAdmin,
    })

    const citas = useQuery({
        queryKey: ['appointments', rango?.desde, rango?.hasta, terapeuta],
        queryFn: () => listAppointments(rango!.desde, rango!.hasta, terapeuta || undefined),
        enabled: !!rango,
        placeholderData: keepPreviousData,
    })

    // FullCalendar avisa aquí cada vez que cambia el rango visible (semana, día, mes)
    function alCambiarFechas(arg: DatesSetArg) {
        const desde = arg.start.toISOString()
        const hasta = arg.end.toISOString()
        setRango((r) => (r && r.desde === desde && r.hasta === hasta ? r : { desde, hasta }))
    }

    // Si el horario nuevo está ocupado, la base de datos rechaza el cambio y la cita regresa a su lugar
    async function alMover(info: EventDropArg) {
        const { start, end } = info.event
        if (!start || !end) {
            info.revert()
            return
        }
        try {
            await moveAppointment(info.event.id, start.toISOString(), end.toISOString())
            queryClient.invalidateQueries({ queryKey: ['appointments'] })
            aviso('Cita movida')
        } catch (e) {
            info.revert()
            aviso(mensajeDeError(e), 'error')
        }
    }

    function alTocarCita(info: EventClickArg) {
        setSeleccionadaId(info.event.id)
    }

    const eventos = citas.data?.map((c) => {
        const color = ESTADOS[c.status]?.color ?? COLOR_DESCONOCIDO
        const activa = c.status === 'pending' || c.status === 'confirmed'
        return {
            id: c.id,
            title: `${c.core_clients?.full_name ?? 'Sin cliente'} · ${c.core_services?.name ?? ''}`,
            start: c.starts_at,
            end: c.ends_at,
            backgroundColor: color,
            borderColor: color,
            startEditable: activa, // solo se mueven las citas activas
            durationEditable: false,
        }
    })

    const seleccionada = citas.data?.find((c) => c.id === seleccionadaId)

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-xl font-semibold">{esAdmin ? 'Agenda' : 'Mi agenda'}</h1>
                <Link
                    to="/citas/nueva"
                    className="inline-flex min-h-11 items-center rounded bg-green-800 px-4 py-2 text-white hover:bg-green-900"
                >
                    Nueva cita
                </Link>
            </div>

            {esAdmin && (
                <div className="max-w-xs">
                    <Select label="Terapeuta" value={terapeuta} onChange={(e) => setTerapeuta(e.target.value)}>
                        <option value="">Todos los terapeutas</option>
                        {terapeutas.data?.map((t) => (
                            <option key={t.id} value={t.id}>{t.nombre}</option>
                        ))}
                    </Select>
                </div>
            )}

            <ul className="flex flex-wrap gap-4 text-sm">
                {Object.values(ESTADOS).map((e) => (
                    <li key={e.label} className="flex items-center gap-2">
                        <span className="size-3 rounded-full" style={{ background: e.color }} />
                        {e.label}
                    </li>
                ))}
            </ul>

            {citas.error && (
                <p className="text-red-600">No se pudieron cargar las citas: {citas.error.message}</p>
            )}

            {/* Calendario claro aunque el tema del sistema sea oscuro */}
            <div className="rounded border bg-white p-2 text-gray-900">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    locale={esLocale}
                    initialView={window.innerWidth < 768 ? 'timeGridDay' : 'timeGridWeek'}
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,timeGridDay',
                    }}
                    firstDay={1}
                    allDaySlot={false}
                    slotMinTime="06:00:00"
                    slotMaxTime="24:00:00"
                    scrollTime="08:00:00"
                    nowIndicator
                    height="75vh"
                    eventDisplay="block"
                    dayMaxEvents={3}
                    eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                    events={eventos ?? []}
                    datesSet={alCambiarFechas}
                    dateClick={(arg) => navigate(`/citas/nueva?inicio=${encodeURIComponent(arg.dateStr)}`)}
                    eventClick={alTocarCita}
                    eventDrop={alMover}
                />
            </div>

            {seleccionada && (
                <AppointmentDetail
                    cita={seleccionada}
                    esAdmin={esAdmin}
                    alCerrar={() => setSeleccionadaId(null)}
                />
            )}
        </div>
    )
}