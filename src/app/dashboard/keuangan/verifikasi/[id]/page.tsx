import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getDonationDetailById } from '@/lib/finance/actions'
import { formatCurrency, formatDateTimeIndo } from '@/lib/finance/utils'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  XCircle,
  User,
  CreditCard,
  FileText,
  ExternalLink,
  History,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DonationDetailPage({ params }: PageProps) {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'BENDAHARA' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const { id } = await params
  const donation = await getDonationDetailById(id)

  if (!donation) {
    redirect('/dashboard/keuangan/verifikasi')
  }

  return (
    <div className="space-y-6 font-sans max-w-4xl mx-auto">
      {/* Back button */}
      <div>
        <Link
          href="/dashboard/keuangan/verifikasi"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-cetiya-blue transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Antrean Verifikasi</span>
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold tracking-wide uppercase border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            Rincian Pengajuan Donasi
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Ref: {donation.reference_number}
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Diajukan pada {formatDateTimeIndo(donation.submitted_at)} &bull; Status:{' '}
            <strong className="text-cetiya-blue-dark">{donation.status}</strong>
          </p>
        </div>

        <div className="shrink-0">
          <span className="font-serif text-2xl sm:text-3xl font-bold text-cetiya-blue-dark">
            {formatCurrency(donation.amount)}
          </span>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Donor */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-cetiya-blue-dark">
            <User className="w-4 h-4 text-cetiya-blue" />
            <span>Data Donatur</span>
          </div>
          <div className="space-y-1 text-xs">
            <div>
              <span className="text-zinc-500">Nama:</span> <strong>{donation.donor_name}</strong>
            </div>
            {donation.donor_phone && (
              <div>
                <span className="text-zinc-500">No. HP / WA:</span> {donation.donor_phone}
              </div>
            )}
            {donation.donor_email && (
              <div>
                <span className="text-zinc-500">Email:</span> {donation.donor_email}
              </div>
            )}
            {donation.user_note && (
              <div className="pt-2 border-t border-border-subtle italic text-foreground/80">
                &quot;{donation.user_note}&quot;
              </div>
            )}
          </div>
        </div>

        {/* Transfer Destination */}
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-cetiya-blue-dark">
            <CreditCard className="w-4 h-4 text-cetiya-blue" />
            <span>Tujuan Dana & Rekening</span>
          </div>
          <div className="space-y-1 text-xs">
            <div>
              <span className="text-zinc-500">Program:</span>{' '}
              <strong>{donation.campaign?.title || 'Dana Kebajikan Umum'}</strong>
            </div>
            <div>
              <span className="text-zinc-500">Rekening Tujuan:</span>{' '}
              {donation.payment_method?.bank_name} &bull; {donation.payment_method?.account_number}
            </div>
            <div>
              <span className="text-zinc-500">Atas Nama:</span>{' '}
              {donation.payment_method?.account_holder}
            </div>
          </div>
        </div>
      </div>

      {/* Proof Viewer */}
      <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <FileText className="w-4 h-4 text-zinc-500" />
            <span>Bukti Transfer (Private Supabase Storage)</span>
          </div>
          {donation.proof_display_url && (
            <a
              href={donation.proof_display_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-cetiya-blue hover:underline font-semibold"
            >
              <span>Buka Gambar Asli</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="relative w-full h-96 rounded-2xl bg-zinc-900 border border-border-subtle overflow-hidden flex items-center justify-center">
          {donation.proof_display_url ? (
            <Image
              src={donation.proof_display_url}
              alt="Bukti Transfer Donasi"
              fill
              className="object-contain"
              unoptimized
            />
          ) : (
            <span className="text-zinc-400 text-xs">Tidak ada bukti transfer dilampirkan.</span>
          )}
        </div>
      </div>

      {/* Verification Trail */}
      {donation.verifications && donation.verifications.length > 0 && (
        <div className="p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            <History className="w-4 h-4 text-purple-600" />
            <span>Riwayat Verifikasi Donasi</span>
          </div>
          <div className="space-y-2">
            {donation.verifications.map((v) => (
              <div
                key={v.id}
                className="p-3 rounded-xl bg-surface-muted/30 border border-border-subtle text-xs flex items-start justify-between"
              >
                <div>
                  <div className="font-semibold text-foreground">
                    {v.verifier?.full_name || 'Bendahara'} ({v.previous_status} &rarr; {v.new_status})
                  </div>
                  {v.notes && <p className="text-zinc-500 italic mt-0.5">&quot;{v.notes}&quot;</p>}
                </div>
                <span className="text-[11px] text-zinc-400">{formatDateTimeIndo(v.created_at)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
