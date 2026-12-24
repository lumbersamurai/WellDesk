import { supabase } from '@/core/supabase'

export async function listLocations() {
  const { data, error } = await supabase
    .from('core_locations')
    .select('id, name, slug, city')
    .order('name')
  if (error) throw error
  return data
}

export async function createLocation(input: { name: string; slug: string; city: string }) {
  const { error } = await supabase.from('core_locations').insert(input)
  if (error) throw error
}

export async function updateLocation(id: string, input: { name: string; city: string }) {
  const { data, error } = await supabase
    .from('core_locations')
    .update(input)
    .eq('id', id)
    .select('id')
  if (error) throw error
  if (data.length === 0) throw new Error('No se guardó: no tienes permiso para editar esta sede.')
}