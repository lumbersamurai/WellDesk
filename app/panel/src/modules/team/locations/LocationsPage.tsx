import { useState, type SubmitEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { createLocation, listLocations } from './locations-api'

// "Sede Centro" -> "sede-centro"
function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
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

  function onSubmit(e: SubmitEvent) {
    e.preventDefault()
    crear.mutate({ name: name.trim(), slug: slugify(name), city: city.trim() })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Sedes</h1>

      <form onSubmit={onSubmit} className="max-w-sm space-y-3">
        <TextField label="Nombre de la sede" value={name}
                   onChange={(e) => setName(e.target.value)} required />
        <TextField label="Ciudad" value={city}
                   onChange={(e) => setCity(e.target.value)} required />
        <Button type="submit" disabled={crear.isPending}>
          {crear.isPending ? 'Guardando…' : 'Agregar sede'}
        </Button>
      </form>

      {isPending && <p>Cargando…</p>}
      {error && <p className="text-red-600">No se pudieron cargar las sedes: {error.message}</p>}
      {sedes?.length === 0 && <p>Todavía no hay sedes. Agrega la primera arriba.</p>}

      <ul className="space-y-2">
        {sedes?.map((s) => (
          <li key={s.id} className="rounded border p-3">
            <p className="font-medium">{s.name}</p>
            <p className="text-sm opacity-70">{s.city}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}