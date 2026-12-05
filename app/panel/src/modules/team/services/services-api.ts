import { supabase } from '@/core/supabase'

export async function listServices() {
  const { data, error } = await supabase
    .from('core_services')
    .select('id, name, slug, duration_min, base_price')
    .order('name')
  if (error) throw error
  return data
}

export async function createService(input: {
  name: string
  slug: string
  duration_min: number
  base_price: number
}) {
  const { error } = await supabase.from('core_services').insert(input)
  if (error) throw error
}