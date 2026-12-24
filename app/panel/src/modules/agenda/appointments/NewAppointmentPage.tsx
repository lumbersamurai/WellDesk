import { useState, type SubmitEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/core/auth/auth-context'
import { Button } from '@/core/ui/Button'
import { Select } from '@/core/ui/Select'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { listTherapistOptions } from '../calendar/calendar-api'
import {
    CANAL,
    createAppointment,
    getMyTherapistId,
    listBookableSpaces,
    listClients,
    listOfferedServices,
    listSalesSources,
    mensajeDeError,
    quickCreateClient,
} from './appointments-api'

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

// Al venir de un clic en el calendario llega "2026-12-07T10:00:00-06:00" (o solo la fecha, en vista de mes)
function inicioInicial(valor: string | null) {
    if (!valor) return ''
    return valor.length === 10 ? `${valor}T09:00` : valor.slice(0, 16)
}

export function NewAppointmentPage() {
    const { profile } = useAuth()
    const esAdmin = profile?.role === 'admin'
    const aviso = useToast()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [params] = useSearchParams()

    const [busqueda, setBusqueda] = useState('')
    const [clienteId, setClienteId] = useState('')
    const [nuevoCliente, setNuevoCliente] = useState(false)
    const [nombre, setNombre] = useState('')
    const [telefono, setTelefono] = useState('')
    const [terapeutaElegido, setTerapeutaElegido] = useState('')
    const [servicioId, setServicioId] = useState('')
    const [consultorioId, setConsultorioId] = useState('')
    const [inicio, setInicio] = useState(() => inicioInicial(params.get('inicio')))
    const [origenId, setOrigenId] = useState('')

    const clientes = useQuery({ queryKey: ['clients'], queryFn: listClients })
    const origenes = useQuery({ queryKey: ['sales-sources'], queryFn: listSalesSources })
    const terapeutas = useQuery({
        queryKey: ['therapist-options'],
        queryFn: listTherapistOptions,
        enabled: esAdmin,
    })
    const miTerapeuta = useQuery({
        queryKey: ['my-therapist', profile?.id],
        queryFn: () => getMyTherapistId(profile!.id),
        enabled: !esAdmin && !!profile,
    })

    // El administrador elige; la terapeuta siempre es ella misma
    const terapeutaId = esAdmin ? terapeutaElegido : (miTerapeuta.data ?? '')

    const servicios = useQuery({
        queryKey: ['offered-services', terapeutaId],
        queryFn: () => listOfferedServices(terapeutaId),
        enabled: !!terapeutaId,
    })
    const consultorios = useQuery({
        queryKey: ['bookable-spaces', terapeutaId],
        queryFn: () => listBookableSpaces(terapeutaId),
        enabled: !!terapeutaId,
    })

    const servicio = servicios.data?.find((s) => s.service_id === servicioId)
    const duracion = servicio?.core_services?.duration_min
    const fin = servicio && duracion && inicio ? new Date(new Date(inicio).getTime() + duracion * 60000) : null
    const cruzaMedianoche = !!fin && fin.toDateString() !== new Date(inicio).toDateString()

    const clientesFiltrados = clientes.data?.filter((c) =>
        c.full_name.toLowerCase().includes(busqueda.toLowerCase()),
    )

    const guardar = useMutation({
        mutationFn: async () => {
            if (!servicio || !fin || !profile) throw new Error('Faltan datos para agendar.')
            const origen = origenId ? Number(origenId) : null

            let idCliente = clienteId
            if (nuevoCliente) {
                idCliente = await quickCreateClient({
                    full_name: nombre.trim(),
                    phone: telefono.trim() || null,
                    source_id: origen,
                })
                // Si la cita falla (por un empalme, por ejemplo), no se vuelve a crear el mismo cliente al reintentar
                setClienteId(idCliente)
                setNuevoCliente(false)
                setBusqueda('')
                queryClient.invalidateQueries({ queryKey: ['clients'] })
            }

            await createAppointment({
                client_id: idCliente,
                therapist_id: terapeutaId,
                space_id: consultorioId,
                service_id: servicioId,
                starts_at: new Date(inicio).toISOString(),
                ends_at: fin.toISOString(),
                price_at_booking: servicio.price,
                source_id: origen,
                channel: CANAL,
                status: 'pending',
                created_by: profile.id,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['appointments'] })
            aviso('Cita agendada')
            navigate(esAdmin ? '/agenda' : '/mi-agenda')
        },
        onError: (e) => aviso(mensajeDeError(e), 'error'),
    })

    const puedeGuardar =
        !!terapeutaId && !!servicioId && !!consultorioId && !!inicio && !cruzaMedianoche &&
        (nuevoCliente ? nombre.trim() !== '' : clienteId !== '')

    function onSubmit(e: SubmitEvent) {
        e.preventDefault()
        guardar.mutate()
    }

    function elegirTerapeuta(id: string) {
        setTerapeutaElegido(id)
        setServicioId('')
        setConsultorioId('')
    }

    return (
        <div className="space-y-6">
            <Link to={esAdmin ? '/agenda' : '/mi-agenda'} className="text-sm underline">
                ← Volver al calendario
            </Link>
            <h1 className="text-xl font-semibold">Nueva cita</h1>

            {!esAdmin && miTerapeuta.isSuccess && !miTerapeuta.data && (
                <p className="text-red-600">Tu usuario aún no está dado de alta como terapeuta. Avisa a la administradora.</p>
            )}

            <form onSubmit={onSubmit} className="max-w-lg space-y-4">
                <fieldset className="space-y-3">
                    <legend className="font-medium">Cliente</legend>
                    {!nuevoCliente ? (
                        <>
                            <TextField label="Buscar por nombre" value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)} />
                            <Select label="Cliente" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                                <option value="">Elige un cliente</option>
                                {clientesFiltrados?.map((c) => (
                                    <option key={c.id} value={c.id}>{c.full_name}</option>
                                ))}
                            </Select>
                            {esAdmin && (
                                <Button type="button" variant="secondary" onClick={() => setNuevoCliente(true)}>
                                    Cliente nuevo
                                </Button>
                            )}
                            {!esAdmin && clientes.data?.length === 0 && (
                                <p className="text-sm opacity-70">
                                    Todavía no tienes clientes. La administración agenda la primera cita de cada cliente nuevo.
                                </p>
                            )}
                        </>
                    ) : (
                        <>
                            <TextField label="Nombre completo" value={nombre}
                                onChange={(e) => setNombre(e.target.value)} required />
                            <TextField label="Teléfono (opcional)" type="tel" value={telefono}
                                onChange={(e) => setTelefono(e.target.value)} />
                            <Button type="button" variant="secondary" onClick={() => setNuevoCliente(false)}>
                                Elegir uno existente
                            </Button>
                        </>
                    )}
                </fieldset>

                {esAdmin ? (
                    <Select label="Terapeuta" value={terapeutaElegido} onChange={(e) => elegirTerapeuta(e.target.value)}>
                        <option value="">Elige un terapeuta</option>
                        {terapeutas.data?.map((t) => (
                            <option key={t.id} value={t.id}>{t.nombre}</option>
                        ))}
                    </Select>
                ) : (
                    <p>Terapeuta: <strong>{profile?.full_name}</strong></p>
                )}

                <Select label="Terapia" value={servicioId} disabled={!terapeutaId}
                    onChange={(e) => setServicioId(e.target.value)}>
                    <option value="">Elige una terapia</option>
                    {servicios.data?.map((s) => (
                        <option key={s.service_id} value={s.service_id}>
                            {s.core_services?.name} · {s.core_services?.duration_min} min
                        </option>
                    ))}
                </Select>
                {terapeutaId && servicios.data?.length === 0 && (
                    <p className="text-sm text-red-600">Este terapeuta no tiene terapias asignadas. Se asignan en su ficha.</p>
                )}

                <Select label="Consultorio" value={consultorioId} disabled={!terapeutaId}
                    onChange={(e) => setConsultorioId(e.target.value)}>
                    <option value="">Elige un consultorio</option>
                    {consultorios.data?.map((c) => (
                        <option key={c.space_id} value={c.space_id}>
                            {c.core_spaces?.name} · {c.core_spaces?.core_locations?.name}
                        </option>
                    ))}
                </Select>
                {terapeutaId && consultorios.data?.length === 0 && (
                    <p className="text-sm text-red-600">Este terapeuta no tiene consultorios asignados. Se asignan en su ficha.</p>
                )}

                <TextField label="Fecha y hora de inicio" type="datetime-local" value={inicio}
                    onChange={(e) => setInicio(e.target.value)} required />

                {servicio && (
                    <div className="rounded border p-3">
                        <p>Precio: <strong>{pesos.format(servicio.price)}</strong></p>
                        {fin && (
                            <p className="text-sm opacity-70">
                                Termina a las {fin.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        )}
                    </div>
                )}

                <Select label="Origen de la venta (opcional)" value={origenId}
                    onChange={(e) => setOrigenId(e.target.value)}>
                    <option value="">Sin especificar</option>
                    {origenes.data?.map((o) => (
                        <option key={o.id} value={o.id}>{o.label}</option>
                    ))}
                </Select>

                <Button type="submit" disabled={!puedeGuardar || guardar.isPending}>
                    {guardar.isPending ? 'Guardando…' : 'Agendar cita'}
                </Button>
            </form>
        </div>
    )
}