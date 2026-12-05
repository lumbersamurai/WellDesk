import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { Select } from '@/core/ui/Select'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { listLocations } from '../locations/locations-api'
import { createSpace, listSpaces } from './spaces-api'

export function SpacesPage() {
  const aviso = useToast()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [locationId, setLocationId] = useState('')

  const sedes = useQuery({ queryKey: ['locations'], queryFn: listLocations })
  const consultorios = useQuery({ queryKey: ['spaces'], queryFn: listSpaces })

  const crear = useMutation({
    mutationFn: createSpace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spaces'] })
      setName('')
      aviso('Consultorio creado')
    },
    onError: (e) => aviso(e.message, 'error'),
  })

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    crear.mutate({ name: name.trim(), location_id: locationId })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Consultorios</h1>

      {sedes.data?.length === 0 ? (
        <p>Primero crea una sede en la pantalla de Sedes.</p>
      ) : (
        <form onSubmit={onSubmit} className="max-w-sm space-y-3">
          <TextField label="Nombre del consultorio" value={name}
                     onChange={(e) => setName(e.target.value)} required />
          <Select label="Sede" value={locationId}
                  onChange={(e) => setLocationId(e.target.value)} required>
            <option value="">Elige una sede</option>
            {sedes.data?.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          <Button type="submit" disabled={crear.isPending}>
            {crear.isPending ? 'Guardando…' : 'Agregar consultorio'}
          </Button>
        </form>
      )}

      {consultorios.isPending && <p>Cargando…</p>}
      {consultorios.error && (
        <p className="text-red-600">No se pudieron cargar los consultorios: {consultorios.error.message}</p>
      )}
      {consultorios.data?.length === 0 && <p>Todavía no hay consultorios.</p>}

      <ul className="space-y-2">
        {consultorios.data?.map((c) => (
          <li key={c.id} className="rounded border p-3">
            <p className="font-medium">{c.name}</p>
            <p className="text-sm opacity-70">{c.core_locations?.name}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}