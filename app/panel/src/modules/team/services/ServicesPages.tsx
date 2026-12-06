import { useState, type SubmitEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { slugify } from '@/core/utils/slugify'
import { createService, listServices } from './services-api'

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

export function ServicesPage() {
    const aviso = useToast()
    const queryClient = useQueryClient()
    const [name, setName] = useState('')
    const [duration, setDuration] = useState('60')
    const [price, setPrice] = useState('')

    const { data: terapias, isPending, error } = useQuery({
        queryKey: ['services'],
        queryFn: listServices,
    })

    const crear = useMutation({
        mutationFn: createService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['services'] })
            setName('')
            setDuration('60')
            setPrice('')
            aviso('Terapia creada')
        },
        onError: (e) => aviso(e.message, 'error'),
    })

    function onSubmit(e: SubmitEvent) {
        e.preventDefault()
        crear.mutate({
            name: name.trim(),
            slug: slugify(name),
            duration_min: Number(duration),
            base_price: Number(price),
        })
    }

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Terapias</h1>

            <form onSubmit={onSubmit} className="max-w-sm space-y-3">
                <TextField label="Nombre de la terapia" value={name}
                    onChange={(e) => setName(e.target.value)} required />
                <TextField label="Duración (minutos)" type="number" min={5} step={1} value={duration}
                    onChange={(e) => setDuration(e.target.value)} required />
                <TextField label="Precio de referencia (MXN)" type="number" min={0} step="0.01" value={price}
                    onChange={(e) => setPrice(e.target.value)} required />
                <Button type="submit" disabled={crear.isPending}>
                    {crear.isPending ? 'Guardando…' : 'Agregar terapia'}
                </Button>
            </form>

            {isPending && <p>Cargando…</p>}
            {error && <p className="text-red-600">No se pudieron cargar las terapias: {error.message}</p>}
            {terapias?.length === 0 && <p>Todavía no hay terapias.</p>}

            <ul className="space-y-2">
                {terapias?.map((t) => (
                    <li key={t.id} className="rounded border p-3">
                        <p className="font-medium">{t.name}</p>
                        <p className="text-sm opacity-70">
                            {t.duration_min} min · {pesos.format(t.base_price)}
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    )
}