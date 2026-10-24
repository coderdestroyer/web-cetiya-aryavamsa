import { SupabaseTestCard } from '@/components/SupabaseTestCard'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-white to-amber-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between p-6 sm:p-12">
      <header className="max-w-4xl w-full mx-auto text-center space-y-3 pt-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-semibold tracking-wide uppercase border border-amber-500/20">
          Cetiya Aryavamsa Portal
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Inisialisasi & Verifikasi Supabase
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
          Halaman pengujian koneksi database dan auth Supabase sebelum melangkah ke pengembangan fitur portal Cetiya Aryavamsa.
        </p>
      </header>

      <main className="w-full my-8 flex items-center justify-center">
        <SupabaseTestCard />
      </main>

      <footer className="text-center text-xs text-zinc-500 dark:text-zinc-500 pb-4">
        Cetiya Aryavamsa &copy; 2026 &bull; Next.js 16 App Router &bull; Supabase SSR
      </footer>
    </div>
  )
}
