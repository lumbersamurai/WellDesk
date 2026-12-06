import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/core/auth/auth-context'
import { Button } from '@/core/ui/Button'
import { Select } from '@/core/ui/Select'
import { TextArea } from '@/core/ui/TextArea'
import { useToast } from '@/core/ui/toast-context'
import { createNote, getMyTherapistId, listNotes } from './clients-api'

const fecha = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

type Props = {
    clientId: string
    citas: { id: string; starts_at: string }[]
}

export function ClientNotes({ clientId, citas }: Props) {
    const { profile } = useAuth()
    const aviso = useToast()
    const queryClient = useQueryClient()
    const [texto, setTexto] = useState('')
    const [citaId, setCitaId] = useState('')

    const miTerapeuta = useQuery({
        queryKey: ['my-therapist', profile?.id],
        queryFn: () => getMyTherapistId(profile!.id),
        enabled: !!profile,
    })
    const notas = useQuery({ queryKey: ['client-notes', clientId], queryFn: () => listNotes(clientId) })

    const guardar = useMutation({
        mutationFn: () =>
            createNote({
                client_id: clientId,
                therapist_id: miTerapeuta.data!,
                note: texto.trim(),
                appointment_id: citaId || null,
            }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['client-notes', clientId] })
            setTexto('')
            setCitaId('')
            aviso('Nota guardada')
        },
        onError: (e) => aviso((e as { message?: string }).message ?? 'No se pudo guardar la nota.', 'error'),
    })

    function onSubmit(e: FormEvent) {
        e.preventDefault()
        guardar.mutate()
    }

    const fechaDeCita = new Map(citas.map((c) => [c.id, fecha.format(new Date(c.starts_at))]))

    return (
        <section className="space-y-4">
            <div>
                <h2 className="font-medium">Notas de seguimiento</h2>
                <p className="text-sm opacity-70">
                    Solo tú ves estas notas. No las ve la administradora ni otros terapeutas.
                </p>
            </div>

            <form onSubmit={onSubmit} className="max-w-lg space-y-3">
                <TextArea label="Nueva nota" value={texto} onChange={(e) => setTexto(e.target.value)} required />
                <Select label="Cita relacionada (opcional)" value={citaId} onChange={(e) => setCitaId(e.target.value)}>
                    <option value="">Ninguna</option>
                    {citas.map((c) => (
                        <option key={c.id} value={c.id}>{fecha.format(new Date(c.starts_at))}</option>
                    ))}
                </Select>
                <Button type="submit" disabled={guardar.isPending || !miTerapeuta.data || texto.trim() === ''}>
                    {guardar.isPending ? 'Guardando…' : 'Guardar nota'}
                </Button>
            </form>

            {notas.isPending && <p>Cargando…</p>}
            {notas.data?.length === 0 && <p>Todavía no hay notas.</p>}

            <ul className="space-y-2">
                {notas.data?.map((n) => (
                    <li key={n.id} className="rounded border p-3">
                        <p className="text-sm opacity-70">
                            {fecha.format(new Date(n.created_at))}
                            {n.appointment_id && fechaDeCita.get(n.appointment_id)
                                ? ` · cita del ${fechaDeCita.get(n.appointment_id)}`
                                : ''}
                        </p>
                        <p className="whitespace-pre-wrap">{n.note}</p>
                    </li>
                ))}
            </ul>
        </section>
    )
}