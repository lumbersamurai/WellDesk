import { supabase } from '@/core/supabase'
import type { Enums } from '@/core/database.types'

export type EstadoCita = Enums<'appointment_status'>

export async function listAppointments(desde: string, hasta: string, therapistId?: string) {
  let consulta = supabase
    .from('agenda_appointments')
    .select(
      'id, starts_at, ends_at, status, price_at_booking, therapist_id, core_clients(full_name), core_services(name), core_spaces(name), core_therapists(core_profiles(full_name))',
    )
    .gte('starts_at', desde)
    .lt('starts_at', hasta)

  if (therapistId) consulta = consulta.eq('therapist_id', therapistId)

  const { data, error } = await consulta
  if (error) throw error
  return data
}

export type Cita = Awaited<ReturnType<typeof listAppointments>>[number]

// Para el filtro del administrador
export async function listTherapistOptions() {
  const { data, error } = await supabase
    .from('core_therapists')
    .select('id, core_profiles(full_name)')
  if (error) throw error
  return data
    .map((t) => ({ id: t.id, nombre: t.core_profiles?.full_name ?? 'Sin nombre' }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
}

export async function updateAppointmentStatus(id: string, status: EstadoCita) {
  const { data, error } = await supabase
    .from('agenda_appointments')
    .update({ status })
    .eq('id', id)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('No se guardó: no tienes permiso para modificar esta cita.')
}

export async function moveAppointment(id: string, starts_at: string, ends_at: string) {
  const { data, error } = await supabase
    .from('agenda_appointments')
    .update({ starts_at, ends_at })
    .eq('id', id)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('No se guardó: no tienes permiso para mover esta cita.')
}