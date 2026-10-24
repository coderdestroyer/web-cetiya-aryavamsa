/**
 * Robust Supabase environment variable sanitizers.
 * Protects against accidental copy-paste typos such as trailing /rest/v1/
 * or leading character slips before JWT tokens (e.g. yeyJ... -> eyJ...).
 */
export function getSanitizedSupabaseEnv() {
  let url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || ''
  let anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || ''

  // 1. Sanitize Supabase URL (strip /rest/v1/ or trailing slash)
  url = url.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '')

  // 2. Sanitize JWT Anon Key (fix accidental prefix like yeyJ... -> eyJ...)
  if (anonKey.startsWith('yeyJ')) {
    anonKey = anonKey.substring(1)
  }

  return {
    supabaseUrl: url,
    supabaseAnonKey: anonKey,
  }
}
