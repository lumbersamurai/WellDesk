import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Button } from '@/core/ui/Button'
import { useToast } from '@/core/ui/toast-context'
import {
  createTherapist,
  listPendingTherapistProfiles,
  listTherapists,
} from './therapists-api'

export function TherapistsPage() {
  const aviso = useToast()
  const queryClient = useQueryClient()

  const { data, isPending, error } = useQuery({
    queryKey: ['therapists'],
    queryFn: listTherapists,
  })
  const pendientes = useQuery({
    queryKey: ['pending-therapists'],
    queryFn: listPendingTherapistProfiles,
  })

  const darDeAlta = useMutation({
    mutationFn: createTherapist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['therapists'] })
      queryClient.invalidateQueries({ queryKey: ['pending-therapists'] })
      aviso('Terapeuta dado de alta')
    },
    onError: (e) => aviso(e.message, 'error'),
  })

  const terapeutas = data
    ?.map((t) => ({
      id: t.id,
      nombre: t.core_profiles?.full_name ?? 'Sin nombre',
      active: t.active,
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Terapeutas</h1>

      {pendientes.data && pendientes.data.length > 0 && (
        <section className="space-y-2 rounded border p-3">
          <h2 className="font-medium">Usuarios pendientes de dar de alta</h2>
          <p className="text-sm opacity-70">
            Ya tienen cuenta como terapeutas, pero aún no aparecen en la lista.
          </p>
          <ul className="space-y-2">
            {pendientes.data.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <span>{p.full_name}</span>
                <Button
                  variant="secondary"
                  disabled={darDeAlta.isPending}
                  onClick={() => darDeAlta.mutate(p.id)}
                >
                  Dar de alta
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isPending && <p>Cargando…</p>}
      {error && <p className="text-red-600">No se pudieron cargar los terapeutas: {error.message}</p>}
      {terapeutas?.length === 0 && <p>Todavía no hay terapeutas dados de alta.</p>}

      <ul className="space-y-2">
        {terapeutas?.map((t) => (
          <li key={t.id}>
            <Link
              to={`/terapeutas/${t.id}`}
              className="flex min-h-11 items-center justify-between rounded border p-3 hover:bg-gray-500/10"
            >
              <span>{t.nombre}</span>
              {!t.active && <span className="text-sm opacity-70">Inactivo</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}