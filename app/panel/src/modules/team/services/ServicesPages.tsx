import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { slugify } from '@/core/utils/slugify'
import { createService, listServices, updateService } from './services-api'

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

type Terapia = { id: string; name: string; duration_min: number; base_price: number }

function ServiceRow({ terapia }: { terapia: Terapia }) {
  const aviso = useToast()
  const queryClient = useQueryClient()
  const [editando, setEditando] = useState(false)
  const [name, setName] = useState(terapia.name)
  const [duration, setDuration] = useState(String(terapia.duration_min))
  const [price, setPrice] = useState(String(terapia.base_price))

  const guardar = useMutation({
    mutationFn: () =>
      updateService(terapia.id, {
        name: name.trim(),
        duration_min: Number(duration),
        base_price: Number(price),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services'] })
      queryClient.invalidateQueries({ queryKey: ['offered-services'] })
      setEditando(false)
      aviso('Terapia actualizada')
    },
    onError: (e) => aviso(e.message, 'error'),
  })

  function cancelar() {
    setName(terapia.name)
    setDuration(String(terapia.duration_min))
    setPrice(String(terapia.base_price))
    setEditando(false)
  }

  return (
    <li className="rounded border p-3">
      {editando ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            guardar.mutate()
          }}
          className="max-w-sm space-y-3"
        >
          <TextField label="Nombre de la terapia" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField label="Duración (minutos)" type="number" min={5} step={5} value={duration}
                     onChange={(e) => setDuration(e.target.value)} required />
          <TextField label="Precio de referencia (MXN)" type="number" min={0} step="0.01" value={price}
                     onChange={(e) => setPrice(e.target.value)} required />
          <div className="flex gap-2">
            <Button type="submit" disabled={guardar.isPending}>
              {guardar.isPending ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button type="button" variant="secondary" onClick={cancelar}>Cancelar</Button>
          </div>
        </form>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium">{terapia.name}</p>
            <p className="text-sm opacity-70">
              {terapia.duration_min} min · {pesos.format(terapia.base_price)}
            </p>
          </div>
          <Button variant="secondary" onClick={() => setEditando(true)}>Editar</Button>
        </div>
      )}
    </li>
  )
}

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

  function onSubmit(e: FormEvent) {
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
        <TextField label="Nombre de la terapia" value={name} onChange={(e) => setName(e.target.value)} required />
        <TextField label="Duración (minutos)" type="number" min={5} step={5} value={duration}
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
          <ServiceRow key={t.id} terapia={t} />
        ))}
      </ul>
    </div>
  )
}