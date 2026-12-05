import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/ui/Button'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { listServices } from '../services/services-api'
import {
  listTherapistServices,
  offerService,
  stopOfferingService,
  updateServicePrice,
} from './therapist-services-api'

type Servicio = { id: string; name: string; duration_min: number; base_price: number }

function ServiceRow({
  therapistId,
  servicio,
  precioActual,
}: {
  therapistId: string
  servicio: Servicio
  precioActual: number | undefined
}) {
  const aviso = useToast()
  const queryClient = useQueryClient()
  const ofrece = precioActual !== undefined
  const [price, setPrice] = useState(String(precioActual ?? servicio.base_price))

  const refrescar = () =>
    queryClient.invalidateQueries({ queryKey: ['therapist-services', therapistId] })

  const alternar = useMutation({
    mutationFn: (ofrecer: boolean) =>
      ofrecer
        ? offerService(therapistId, servicio.id, Number(price))
        : stopOfferingService(therapistId, servicio.id),
    onSuccess: refrescar,
    onError: (e) => aviso(e.message, 'error'),
  })

  const guardar = useMutation({
    mutationFn: () => updateServicePrice(therapistId, servicio.id, Number(price)),
    onSuccess: () => {
      refrescar()
      aviso('Precio guardado')
    },
    onError: (e) => aviso(e.message, 'error'),
  })

  const precioValido = price !== '' && Number(price) >= 0
  const cambio = Number(price) !== precioActual

  return (
    <li className="space-y-3 rounded border p-3">
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          className="size-5"
          checked={ofrece}
          disabled={alternar.isPending || (!ofrece && !precioValido)}
          onChange={(e) => alternar.mutate(e.target.checked)}
        />
        <span>
          {servicio.name} <span className="opacity-70">· {servicio.duration_min} min</span>
        </span>
      </label>

      {ofrece && (
        <div className="flex items-end gap-2">
          <TextField
            label="Precio (MXN)"
            type="number"
            min={0}
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <Button
            variant="secondary"
            disabled={guardar.isPending || !precioValido || !cambio}
            onClick={() => guardar.mutate()}
          >
            Guardar precio
          </Button>
        </div>
      )}
    </li>
  )
}

export function TherapistServices({ therapistId }: { therapistId: string }) {
  const terapias = useQuery({ queryKey: ['services'], queryFn: listServices })
  const ofrecidas = useQuery({
    queryKey: ['therapist-services', therapistId],
    queryFn: () => listTherapistServices(therapistId),
  })

  const precios = new Map(ofrecidas.data?.map((s) => [s.service_id, s.price]))

  return (
    <section className="space-y-3">
      <h2 className="font-medium">Terapias que ofrece y su precio</h2>
      {terapias.isPending && <p>Cargando…</p>}
      {terapias.data?.length === 0 && <p>Primero crea terapias en la pantalla de Terapias.</p>}
      {ofrecidas.isSuccess && (
        <ul className="space-y-2">
          {terapias.data?.map((t) => (
            <ServiceRow
              key={t.id}
              therapistId={therapistId}
              servicio={t}
              precioActual={precios.get(t.id)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}