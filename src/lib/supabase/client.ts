import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { getSanitizedSupabaseEnv } from './env'

export function createClient() {
  const { supabaseUrl, supabaseAnonKey } = getSanitizedSupabaseEnv()

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY) are missing.')
  }

  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
}
