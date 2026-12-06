import { useState, type SubmitEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { TextArea } from '@/core/ui/TextArea'
import { useToast } from '@/core/ui/toast-context'
import { updateTherapist } from './therapists-api'

type Props = { id: string; bio: string | null; active: boolean }

export function TherapistFicha({ id, bio, active }: Props) {
    const aviso = useToast()
    const queryClient = useQueryClient()
    const [publicBio, setPublicBio] = useState(bio ?? '')
    const [activa, setActiva] = useState(active)

    const guardar = useMutation({
        mutationFn: () =>
            updateTherapist(id, { public_bio: publicBio.trim() || null, active: activa }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['therapist', id] })
            queryClient.invalidateQueries({ queryKey: ['therapists'] })
            aviso('Ficha guardada')
        },
        onError: (e) => aviso(e.message, 'error'),
    })

    function onSubmit(e: SubmitEvent) {
        e.preventDefault()
        guardar.mutate()
    }

    return (
        <form onSubmit={onSubmit} className="max-w-lg space-y-3">
            <h2 className="font-medium">Ficha</h2>
            <TextArea label="Presentación pública (opcional)" value={publicBio}
                onChange={(e) => setPublicBio(e.target.value)} />
            <label className="flex min-h-11 items-center gap-3">
                <input type="checkbox" className="size-5" checked={activa}
                    onChange={(e) => setActiva(e.target.checked)} />
                <span>Terapeuta activo</span>
            </label>
            <Button type="submit" disabled={guardar.isPending}>
                {guardar.isPending ? 'Guardando…' : 'Guardar ficha'}
            </Button>
        </form>
    )
}