import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { listTherapists } from './therapists-api'

export function TherapistsPage() {
  const { data, isPending, error } = useQuery({
    queryKey: ['therapists'],
    queryFn: listTherapists,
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

      {isPending && <p>Cargando…</p>}
      {error && <p className="text-red-600">No se pudieron cargar los terapeutas: {error.message}</p>}
      {terapeutas?.length === 0 && (
        <p>Todavía no hay terapeutas. Se dan de alta primero en Supabase (Authentication) y en la tabla de terapeutas.</p>
      )}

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