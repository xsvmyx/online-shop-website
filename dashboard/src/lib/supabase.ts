import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  import.meta.env.SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL ||
  'http://127.0.0.1:54321'
const supabaseAnonKey =
  import.meta.env.SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'store_admin_auth_token',
  },
})

/**
 * Résout l'URL d'une image de produit :
 * - Si c'est déjà une URL HTTP(S) complète ou Data URI, la renvoie telle quelle.
 * - Si c'est un chemin relatif stocké dans Supabase Storage ('product-images/...'),
 *   génère automatiquement l'URL publique Supabase correspondante.
 */
export const getProductImageUrl = (imagePath?: string | null): string | null => {
  if (!imagePath || typeof imagePath !== 'string') return null
  const trimmed = imagePath.trim()
  if (!trimmed) return null

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed
  }

  // Nettoie le préfixe du bucket si présent
  const cleanPath = trimmed.replace(/^product-images\//, '').replace(/^\/+/, '')
  const { data } = supabase.storage.from('product-images').getPublicUrl(cleanPath)
  return data?.publicUrl || null
}

