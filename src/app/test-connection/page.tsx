import { SupabaseTestCard } from '@/components/SupabaseTestCard'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function TestConnectionPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between p-6 sm:p-12">
      <div className="max-w-xl mx-auto w-full pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda Cetiya</span>
        </Link>
        <SupabaseTestCard />
      </div>
      <footer className="text-center text-xs text-zinc-400 py-6">
        Cetiya Aryavamsa &bull; Developer Diagnostics
      </footer>
    </div>
  )
}
