import { supabase } from '@/core/supabase'
import type { TablesInsert } from '@/core/database.types'

// Canal por el que entra la cita (enum booking_channel: admin, web, instagram, whatsapp)
export const CANAL: TablesInsert<'agenda_appointments'>['channel'] = 'admin'

export function mensajeDeError(e: unknown) {
  const code = typeof e === 'object' && e !== null && 'code' in e ? (e as { code?: string }).code : undefined
  if (code === '23P01') return 'Ese terapeuta o consultorio ya tiene una cita a esa hora.'
  if (code === '23503') return 'Ese terapeuta no tiene asignado ese consultorio.'
  return (e as { message?: string })?.message ?? 'Ocurrió un error inesperado.'
}

export async function listClients() {
  const { data, error } = await supabase
    .from('core_clients')
    .select('id, full_name, phone')
    .order('full_name')
  if (error) throw error
  return data
}

export async function quickCreateClient(input: {
  full_name: string
  phone: string | null
  source_id: number | null
}) {
  const { data, error } = await supabase.from('core_clients').insert(input).select('id').single()
  if (error) throw error
  return data.id
}

export async function listSalesSources() {
  const { data, error } = await supabase.from('core_sales_sources').select('id, label')
  if (error) throw error
  return data
}

export async function getMyTherapistId(profileId: string) {
  const { data, error } = await supabase
    .from('core_therapists')
    .select('id')
    .eq('profile_id', profileId)
    .maybeSingle()
  if (error) throw error
  return data?.id ?? null
}

export async function listOfferedServices(therapistId: string) {
  const { data, error } = await supabase
    .from('team_therapist_services')
    .select('service_id, price, core_services(name, duration_min)')
    .eq('therapist_id', therapistId)
  if (error) throw error
  return data
}

export async function listBookableSpaces(therapistId: string) {
  const { data, error } = await supabase
    .from('core_therapist_spaces')
    .select('space_id, core_spaces(name, core_locations(name))')
    .eq('therapist_id', therapistId)
  if (error) throw error
  return data
}

export async function createAppointment(input: TablesInsert<'agenda_appointments'>) {
  const { error } = await supabase.from('agenda_appointments').insert(input)
  if (error) throw error
}