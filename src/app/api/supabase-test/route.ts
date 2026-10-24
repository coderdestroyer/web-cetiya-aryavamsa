import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    // Test 1: Check Auth service connectivity
    const authStart = Date.now()
    const { error: authError } = await supabase.auth.getSession()
    const authLatency = Date.now() - authStart

    if (authError && authError.message.includes('API key')) {
      return NextResponse.json({
        success: false,
        message: 'Koneksi gagal: API Key / Anon Key tidak valid.',
        error: authError.message,
      }, { status: 401 })
    }

    // Test 2: Check Database / PostgREST connectivity
    const dbStart = Date.now()
    // Even if no tables are created yet, hitting Supabase returns empty or table not found (valid connection)
    const { error: dbError } = await supabase.from('_ping').select('*').limit(1)
    const dbLatency = Date.now() - dbStart

    const isDbConnected = !dbError || dbError.code === 'PGRST205' || dbError.code === '42P01' || dbError.message.includes('relation')

    if (!isDbConnected && dbError?.message?.includes('FetchError')) {
      return NextResponse.json({
        success: false,
        message: 'Koneksi gagal: Gagal menghubungi Supabase URL. Periksa koneksi internet dan format URL.',
        error: dbError.message,
      }, { status: 502 })
    }

    return NextResponse.json({
      success: true,
      message: 'Koneksi ke Supabase berhasil terhubung!',
      details: {
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Terkonfigurasi' : 'Tidak ditemukan',
        anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Terkonfigurasi' : 'Tidak ditemukan',
        authLatencyMs: authLatency,
        dbLatencyMs: dbLatency,
      },
    })
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred'
    return NextResponse.json({
      success: false,
      message: 'Terjadi kesalahan saat menguji koneksi Supabase.',
      error: errorMessage,
    }, { status: 500 })
  }
}
