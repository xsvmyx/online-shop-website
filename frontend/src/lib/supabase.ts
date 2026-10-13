import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'

if (!import.meta.env.VITE_SUPABASE_URL) {
  console.warn('⚠️ [Frontend] VITE_SUPABASE_URL non défini dans .env, utilisation du fallback local.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const getProductImageUrl = (imagePath?: string | null): string | null => {
  if (!imagePath || typeof imagePath !== 'string') return null
  const trimmed = imagePath.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed
  }
  const cleanPath = trimmed.replace(/^product-images\//, '').replace(/^\/+/, '')
  const { data } = supabase.storage.from('product-images').getPublicUrl(cleanPath)
  return data?.publicUrl || null
}
