import { supabase } from '@/core/supabase'

export async function listTherapistServices(therapistId: string) {
  const { data, error } = await supabase
    .from('team_therapist_services')
    .select('service_id, price')
    .eq('therapist_id', therapistId)
  if (error) throw error
  return data
}

export async function offerService(therapistId: string, serviceId: string, price: number) {
  const { error } = await supabase
    .from('team_therapist_services')
    .insert({ therapist_id: therapistId, service_id: serviceId, price })
  if (error) throw error
}

export async function updateServicePrice(therapistId: string, serviceId: string, price: number) {
  const { data, error } = await supabase
    .from('team_therapist_services')
    .update({ price })
    .eq('therapist_id', therapistId)
    .eq('service_id', serviceId)
    .select('service_id')
  if (error) throw error
  if (data.length === 0) throw new Error('No se guardó: no tienes permiso para cambiar este precio.')
}

export async function stopOfferingService(therapistId: string, serviceId: string) {
  const { error } = await supabase
    .from('team_therapist_services')
    .delete()
    .eq('therapist_id', therapistId)
    .eq('service_id', serviceId)
  if (error) throw error
}

