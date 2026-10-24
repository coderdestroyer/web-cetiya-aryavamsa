'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, XCircle, RefreshCw, Database, ShieldCheck, Clock, ExternalLink } from 'lucide-react'

interface TestResult {
  success: boolean
  message: string
  error?: string
  details?: {
    supabaseUrl: string
    anonKey: string
    authLatencyMs: number
    dbLatencyMs: number
  }
}

export function SupabaseTestCard() {
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState<TestResult | null>(null)

  const runTest = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/supabase-test')
      const data = await res.json()
      setResult(data)
    } catch (err: unknown) {
      setResult({
        success: false,
        message: 'Gagal menghubungi endpoint tes lokal.',
        error: err instanceof Error ? err.message : String(err),
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runTest()
  }, [])

  return (
    <div className="w-full max-w-xl mx-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md p-6 shadow-xl transition-all">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Status Koneksi Supabase
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Cetiya Aryavamsa Database & Auth Integration
            </p>
          </div>
        </div>

        <button
          onClick={runTest}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Menguji...' : 'Uji Ulang'}
        </button>
      </div>

      {loading && !result && (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-zinc-500">
          <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
          <span className="text-sm font-medium">Sedang memverifikasi koneksi ke Supabase...</span>
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div
            className={`flex items-start gap-3 p-3.5 rounded-xl border text-sm ${
              result.success
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-900/50 dark:text-emerald-300'
                : 'bg-rose-50/80 border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-900/50 dark:text-rose-300'
            }`}
          >
            {result.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold">{result.message}</div>
              {result.error && (
                <div className="mt-1 text-xs opacity-90 font-mono bg-black/5 dark:bg-white/5 p-2 rounded">
                  {result.error}
                </div>
              )}
            </div>
          </div>

          {result.details && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Auth Latency
                </span>
                <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                  {result.details.authLatencyMs} ms
                </span>
              </div>
              <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> DB Latency
                </span>
                <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">
                  {result.details.dbLatencyMs} ms
                </span>
              </div>
            </div>
          )}

          {!result.success && (
            <div className="text-xs text-zinc-600 dark:text-zinc-400 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 space-y-2">
              <div className="font-semibold text-amber-800 dark:text-amber-400">
                Langkah Troubleshooting:
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  Pastikan file <code>.env.local</code> atau <code>.env</code> sudah disimpan (<strong>Ctrl + S</strong>).
                </li>
                <li>
                  Format variabel harus:
                  <pre className="mt-1 p-1.5 bg-black/5 dark:bg-white/5 rounded font-mono text-[11px]">
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co{'\n'}
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
                  </pre>
                </li>
                <li>
                  Jika baru saja mengisi file env, restart dev server dengan menghentikan terminal (<strong>Ctrl + C</strong>) lalu jalankan kembali <code>npm run dev</code>.
                </li>
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
