import { supabase } from '@/core/supabase'
import type { TablesInsert } from '@/core/database.types'

export async function searchClients(texto: string) {
  let consulta = supabase
    .from('core_clients')
    .select('id, full_name, phone, email, source_id')
    .order('full_name')
    .limit(100)

  if (texto.trim()) consulta = consulta.ilike('full_name', `%${texto.trim()}%`)

  const { data, error } = await consulta
  if (error) throw error
  return data
}

export async function getClient(id: string) {
  const { data, error } = await supabase
    .from('core_clients')
    .select('id, full_name, phone, email, instagram_handle, source_id, created_at')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listClientAppointments(clientId: string) {
  const { data, error } = await supabase
    .from('agenda_appointments')
    .select(
      'id, starts_at, status, price_at_booking, core_services(name), core_spaces(name), core_therapists(core_profiles(full_name))',
    )
    .eq('client_id', clientId)
    .order('starts_at', { ascending: false })
  if (error) throw error
  return data
}

export async function listSources() {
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

// La base de datos solo devuelve las notas del terapeuta que inició sesión
export async function listNotes(clientId: string) {
  const { data, error } = await supabase
    .from('patients_clinical_notes')
    .select('id, note, appointment_id, created_at')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function createNote(input: TablesInsert<'patients_clinical_notes'>) {
  const { error } = await supabase.from('patients_clinical_notes').insert(input)
  if (error) throw error
}