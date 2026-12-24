import { supabase } from '@/core/supabase'

export async function listSpaces() {
  const { data, error } = await supabase
    .from('core_spaces')
    .select('id, name, location_id, core_locations(name)')
    .order('name')
  if (error) throw error
  return data
}

export async function createSpace(input: { name: string; location_id: string }) {
  const { error } = await supabase.from('core_spaces').insert(input)
  if (error) throw error
}

export async function updateSpace(id: string, input: { name: string; location_id: string }) {
  const { data, error } = await supabase
    .from('core_spaces')
    .update(input)
    .eq('id', id)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('No se guardó: no tienes permiso para editar este consultorio.')
}