import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { slugify } from '@/core/utils/slugify'
import { createLocation, listLocations, updateLocation } from './locations-api'

type Sede = { id: string; name: string; city: string | null }

function LocationRow({ sede }: { sede: Sede }) {
  const aviso = useToast()
  const queryClient = useQueryClient()
  const [editando, setEditando] = useState(false)
  const [name, setName] = useState(sede.name)
  const [city, setCity] = useState(sede.city ?? '')

  const guardar = useMutation({
    mutationFn: () => updateLocation(sede.id, { name: name.trim(), city: city.trim() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] })
      queryClient.invalidateQueries({ queryKey: ['spaces'] })
      setEditando(false)
      aviso('Sede actualizada')
    },
    onError: (e) => aviso(e.message, 'error'),
  })

  function cancelar() {
    setName(sede.name)
    setCity(sede.city ?? '')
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
          <TextField label="Nombre de la sede" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField label="Ciudad" value={city} onChange={(e) => setCity(e.target.value)} required />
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
            <p className="font-medium">{sede.name}</p>
            <p className="text-sm opacity-70">{sede.city}</p>
          </div>
          <Button variant="secondary" onClick={() => setEditando(true)}>Editar</Button>
        </div>
      )}
    </li>
  )
}

export function LocationsPage() {
  const aviso = useToast()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [city, setCity] = useState('')

  const { data: sedes, isPending, error } = useQuery({
    queryKey: ['locations'],
    queryFn: listLocations,
  })

  const crear = useMutation({
    mutationFn: createLocation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['locations'] })
      setName('')
      setCity('')
      aviso('Sede creada')
    },
    onError: (e) => aviso(e.message, 'error'),
  })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    crear.mutate({ name: name.trim(), slug: slugify(name), city: city.trim() })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Sedes</h1>

      <form onSubmit={onSubmit} className="max-w-sm space-y-3">
        <TextField label="Nombre de la sede" value={name} onChange={(e) => setName(e.target.value)} required />
        <TextField label="Ciudad" value={city} onChange={(e) => setCity(e.target.value)} required />
        <Button type="submit" disabled={crear.isPending}>
          {crear.isPending ? 'Guardando…' : 'Agregar sede'}
        </Button>
      </form>

      {isPending && <p>Cargando…</p>}
      {error && <p className="text-red-600">No se pudieron cargar las sedes: {error.message}</p>}
      {sedes?.length === 0 && <p>Todavía no hay sedes. Agrega la primera arriba.</p>}

      <ul className="space-y-2">
        {sedes?.map((s) => (
          <LocationRow key={s.id} sede={s} />
        ))}
      </ul>
    </div>
  )
}