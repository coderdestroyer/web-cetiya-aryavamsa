import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { Settings, ShieldCheck, Database, Building2, Lock, ExternalLink } from 'lucide-react'

export default async function AdminPengaturanPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold tracking-wide uppercase border border-border-subtle">
            <Settings className="w-3.5 h-3.5 text-zinc-500" />
            Konfigurasi Portal
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Pengaturan Website & Profil Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75">
            Informasi identitas yayasan, kebijakan keamanan sistem, dan status integrasi Supabase.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Identitas Yayasan Card */}
        <div className="p-6 rounded-2xl border border-border-subtle bg-surface shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border-subtle">
            <div className="p-2 rounded-xl bg-aryavamsa-gold-pale text-buddha-bronze">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-bold text-cetiya-blue-dark">
              Identitas & Sekretariat Cetiya
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-zinc-400 block">Nama Rumah Ibadah:</span>
              <span className="font-semibold text-foreground text-sm">Cetiya Aryavamsa</span>
            </div>
            <div>
              <span className="text-zinc-400 block">Alamat Sekretariat:</span>
              <span className="text-foreground">Jl. Aryavamsa No. 8, Cetiya Dhammasala</span>
            </div>
            <div>
              <span className="text-zinc-400 block">Hotline WhatsApp / Telepon:</span>
              <span className="text-foreground">+62 812-3456-7890</span>
            </div>
            <div>
              <span className="text-zinc-400 block">Email Resmi:</span>
              <span className="text-foreground">info@cetiyaaryavamsa.org</span>
            </div>
          </div>
        </div>

        {/* Keamanan & Kebijakan RLS Card */}
        <div className="p-6 rounded-2xl border border-border-subtle bg-surface shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border-subtle">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-base font-bold text-cetiya-blue-dark">
              Keamanan & Otorisasi Sesuai PRD
            </h3>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-muted/60 border border-border-subtle">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <strong className="text-foreground block">Row Level Security (RLS) Aktif</strong>
                <span className="text-zinc-500">
                  Seluruh tabel dilindungi di tingkat PostgreSQL. Data bukti transfer donasi tersimpan dalam bucket privat.
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-muted/60 border border-border-subtle">
              <Database className="w-4 h-4 text-cetiya-blue shrink-0 mt-0.5" />
              <div>
                <strong className="text-foreground block">Anti Double Verification Lock</strong>
                <span className="text-zinc-500">
                  Prosedur verifikasi donasi dilindungi transaksi locking <code>FOR UPDATE</code> untuk mencegah approval ganda.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
