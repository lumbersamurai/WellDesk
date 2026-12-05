import { supabase } from '@/core/supabase'

export async function listTherapists() {
  const { data, error } = await supabase
    .from('core_therapists')
    .select('id, public_bio, active, core_profiles(full_name)')
  if (error) throw error
  return data
}

export async function getTherapist(id: string) {
  const { data, error } = await supabase
    .from('core_therapists')
    .select('id, public_bio, active, core_profiles(full_name)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function listTherapistSpaces(therapistId: string) {
  const { data, error } = await supabase
    .from('core_therapist_spaces')
    .select('space_id')
    .eq('therapist_id', therapistId)
  if (error) throw error
  return data
}

export async function assignSpace(therapistId: string, spaceId: string) {
  const { error } = await supabase
    .from('core_therapist_spaces')
    .insert({ therapist_id: therapistId, space_id: spaceId })
  if (error) throw error
}

export async function unassignSpace(therapistId: string, spaceId: string) {
  const { error } = await supabase
    .from('core_therapist_spaces')
    .delete()
    .eq('therapist_id', therapistId)
    .eq('space_id', spaceId)
  if (error) throw error
}

export async function updateTherapist(
  id: string,
  input: { public_bio: string | null; active: boolean },
) {
  const { data, error } = await supabase
    .from('core_therapists')
    .update(input)
    .eq('id', id)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('No se guardó: no tienes permiso para editar este terapeuta.')
}