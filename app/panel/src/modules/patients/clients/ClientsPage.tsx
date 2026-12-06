import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { TextField } from '@/core/ui/TextField'
import { listSources, searchClients } from './clients-api'

export function ClientsPage() {
  const [texto, setTexto] = useState('')
  const [buscado, setBuscado] = useState('')

  // Espera 300 ms después de la última tecla para no consultar en cada letra
  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 300)
    return () => clearTimeout(t)
  }, [texto])

  const clientes = useQuery({
    queryKey: ['clients-search', buscado],
    queryFn: () => searchClients(buscado),
    placeholderData: keepPreviousData,
  })
  const origenes = useQuery({ queryKey: ['sources-all'], queryFn: listSources })

  const etiquetaOrigen = new Map(origenes.data?.map((o) => [o.id, o.label]))

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Clientes</h1>

      <div className="max-w-sm">
        <TextField label="Buscar por nombre" value={texto} onChange={(e) => setTexto(e.target.value)} />
      </div>

      {clientes.isPending && <p>Cargando…</p>}
      {clientes.error && (
        <p className="text-red-600">No se pudieron cargar los clientes: {clientes.error.message}</p>
      )}
      {clientes.data?.length === 0 && (
        <p>{buscado ? 'Ningún cliente coincide con la búsqueda.' : 'Todavía no hay clientes.'}</p>
      )}

      <ul className="space-y-2">
        {clientes.data?.map((c) => (
          <li key={c.id}>
            <Link to={`/clientes/${c.id}`} className="block min-h-11 rounded border p-3 hover:bg-gray-500/10">
              <p className="font-medium">{c.full_name}</p>
              <p className="text-sm opacity-70">
                {[c.phone, c.source_id ? etiquetaOrigen.get(c.source_id) : null].filter(Boolean).join(' · ')}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}