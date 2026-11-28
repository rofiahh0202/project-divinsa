import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.NEXT_PUBLIC_DIVINSASUPABASE_URL
const supabaseKey =
  import.meta.env.NEXT_PUBLIC_DIVINSASUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.NEXT_PUBLIC_DIVINSASUPABASE_ANON_KEY

export const supabaseConfigError =
  !supabaseUrl || !supabaseKey
    ? 'Konfigurasi Supabase belum lengkap. Periksa URL dan publishable key di .env.local, lalu mulai ulang Vite.'
    : ''

export const supabase = supabaseConfigError
  ? null
  : createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    })
