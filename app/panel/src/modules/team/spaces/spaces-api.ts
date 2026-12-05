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