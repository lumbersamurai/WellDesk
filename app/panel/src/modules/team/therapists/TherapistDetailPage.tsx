import { TherapistFicha } from './TherapistFicha'
import { TherapistServices } from './TherapistServices'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { useToast } from '@/core/ui/toast-context'
import { listSpaces } from '../spaces/spaces-api'
import {
    assignSpace,
    getTherapist,
    listTherapistSpaces,
    unassignSpace,
} from './therapists-api'

export function TherapistDetailPage() {
    const { id = '' } = useParams()
    const aviso = useToast()
    const queryClient = useQueryClient()

    const terapeuta = useQuery({ queryKey: ['therapist', id], queryFn: () => getTherapist(id) })
    const consultorios = useQuery({ queryKey: ['spaces'], queryFn: listSpaces })
    const asignados = useQuery({
        queryKey: ['therapist-spaces', id],
        queryFn: () => listTherapistSpaces(id),
    })

    const cambiar = useMutation({
        mutationFn: ({ spaceId, asignar }: { spaceId: string; asignar: boolean }) =>
            asignar ? assignSpace(id, spaceId) : unassignSpace(id, spaceId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['therapist-spaces', id] }),
        onError: (e) => aviso(e.message, 'error'),
    })

    const idsAsignados = new Set(asignados.data?.map((a) => a.space_id))

    if (terapeuta.isPending) return <p>Cargando…</p>
    if (!terapeuta.data) return <p>No se encontró a este terapeuta.</p>

    return (
        <div className="space-y-6">
            <Link to="/terapeutas" className="text-sm underline">← Volver a terapeutas</Link>
            <h1 className="text-xl font-semibold">
                {terapeuta.data.core_profiles?.full_name ?? 'Sin nombre'}
            </h1>
            <TherapistFicha
                key={id}
                id={id}
                bio={terapeuta.data.public_bio}
                active={terapeuta.data.active}
            />

            <section className="space-y-3">
                <h2 className="font-medium">Consultorios donde atiende</h2>
                {consultorios.data?.length === 0 && <p>Primero crea consultorios.</p>}
                <ul className="space-y-2">
                    {consultorios.data?.map((c) => (
                        <li key={c.id}>
                            <label className="flex min-h-11 items-center gap-3 rounded border p-3">
                                <input
                                    type="checkbox"
                                    className="size-5"
                                    checked={idsAsignados.has(c.id)}
                                    disabled={cambiar.isPending}
                                    onChange={(e) => cambiar.mutate({ spaceId: c.id, asignar: e.target.checked })}
                                />
                                <span>
                                    {c.name} <span className="opacity-70">· {c.core_locations?.name}</span>
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>
            </section>

            <TherapistServices therapistId={id} />
        </div>
    )
}