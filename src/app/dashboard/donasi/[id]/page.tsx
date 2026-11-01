import { redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getMyDonationDetail } from '@/lib/user-donations/actions'
import { DonationDetailPaymentQr } from '@/components/dashboard/donations/DonationDetailPaymentQr'
import {
  ArrowLeft,
  Heart,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  CreditCard,
  User,
  FileText,
  ExternalLink,
  History,
  ShieldCheck,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

interface UserDonationDetailPageProps {
  params: Promise<{ id: string }>
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

function formatDateTimeIndo(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB'
  } catch {
    return dateStr
  }
}

export default async function UserDonationDetailPage({ params }: UserDonationDetailPageProps) {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    redirect('/login')
  }

  const { id } = await params
  const donation = await getMyDonationDetail(id)

  if (!donation) {
    return (
      <div className="space-y-6 font-sans">
        <Link
          href="/dashboard/donasi"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/70 hover:text-cetiya-blue transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Riwayat Donasi</span>
        </Link>

        <div className="p-12 text-center rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3">
          <p className="text-sm font-semibold text-foreground">
            Data Donasi Tidak Ditemukan
          </p>
          <p className="text-xs text-foreground/60 max-w-sm mx-auto">
            Transaksi donasi yang Anda tuju mungkin tidak ada atau bukan milik akun Anda.
          </p>
        </div>
      </div>
    )
  }

  const getStatusBadge = () => {
    switch (donation.status) {
      case 'PENDING_VERIFICATION':
        return {
          label: 'Menunggu Verifikasi',
          style: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: Clock,
          desc: 'Pengajuan donasi Anda telah kami terima dan sedang diverifikasi oleh Bendahara Cetiya.',
        }
      case 'VERIFIED':
        return {
          label: 'Terverifikasi (Sah)',
          style: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          icon: CheckCircle2,
          desc: 'Dana kebajikan Anda telah diverifikasi masuk ke rekening resmi dan tercatat di Buku Kas Umum.',
        }
      case 'REJECTED':
        return {
          label: 'Ditolak',
          style: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: XCircle,
          desc: 'Pengajuan donasi tidak dapat diverifikasi sesuai mutasi rekening bank Cetiya.',
        }
      case 'CANCELLED':
        return {
          label: 'Dibatalkan',
          style: 'bg-zinc-100 text-zinc-600 border-zinc-200',
          icon: XCircle,
          desc: 'Pengajuan donasi dibatalkan.',
        }
    }
  }

  const badge = getStatusBadge()
  const StatusIcon = badge.icon

  return (
    <div className="space-y-6 font-sans">
      {/* Back Link */}
      <Link
        href="/dashboard/donasi"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/70 hover:text-cetiya-blue transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Riwayat Donasi</span>
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
            <Heart className="w-3.5 h-3.5 text-aryavamsa-gold" />
            Rincian Donasi
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Ref: {donation.reference_number}
          </h1>
          <p className="text-xs sm:text-sm text-foreground/60">
            Diajukan pada {formatDateTimeIndo(donation.submitted_at)}
          </p>
        </div>

        <div className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-2 ${badge.style}`}>
          <StatusIcon className="w-4 h-4" />
          <span>{badge.label}</span>
        </div>
      </div>

      {/* Status Notice Banner */}
      <div className={`p-4 rounded-2xl border flex items-start gap-3 ${badge.style}`}>
        <StatusIcon className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <strong className="block text-xs uppercase tracking-wide">{badge.label}</strong>
          <p className="text-xs leading-relaxed">{badge.desc}</p>
        </div>
      </div>

      {/* Main Grid: Details & Proof */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Donation Information */}
        <div className="p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-5">
          <h2 className="font-serif text-lg font-bold text-cetiya-blue-dark flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-aryavamsa-gold-dark" />
            Informasi Transaksi Dana
          </h2>

          <div className="space-y-3.5 text-xs sm:text-sm">
            <div className="flex justify-between py-2 border-b border-border-subtle">
              <span className="text-foreground/60">Nominal Donasi:</span>
              <strong className="font-serif text-lg text-aryavamsa-gold-dark">
                {formatCurrency(donation.amount)}
              </strong>
            </div>

            <div className="flex justify-between py-2 border-b border-border-subtle">
              <span className="text-foreground/60">Program Donasi:</span>
              <strong className="text-foreground text-right">
                {donation.campaign?.title || 'Dana Kebajikan Umum'}
              </strong>
            </div>

            <div className="flex justify-between py-2 border-b border-border-subtle">
              <span className="text-foreground/60">Atas Nama Donatur:</span>
              <span className="text-foreground font-medium">{donation.donor_name}</span>
            </div>

            {donation.donor_phone && (
              <div className="flex justify-between py-2 border-b border-border-subtle">
                <span className="text-foreground/60">Nomor Kontak / WhatsApp:</span>
                <span className="font-mono text-foreground">{donation.donor_phone}</span>
              </div>
            )}

            {donation.payment_method && (
              <div className="py-2 border-b border-border-subtle space-y-2">
                <div className="flex justify-between">
                  <span className="text-foreground/60">Rekening Tujuan:</span>
                  <span className="text-foreground text-right font-medium">
                    {donation.payment_method.bank_name} - {donation.payment_method.account_number}
                  </span>
                </div>
                {donation.payment_method.qr_image_url && (
                  <DonationDetailPaymentQr
                    bankName={donation.payment_method.bank_name}
                    accountNumber={donation.payment_method.account_number}
                    accountHolder={donation.payment_method.account_holder}
                    qrImageUrl={donation.payment_method.qr_image_url}
                  />
                )}
              </div>
            )}

            {donation.user_note && (
              <div className="pt-2">
                <span className="text-foreground/60 block mb-1">Pesan Doa / Pelimpahan Jasa:</span>
                <p className="p-3 rounded-xl bg-surface-muted border border-border-subtle italic text-foreground/80 leading-relaxed">
                  &quot;{donation.user_note}&quot;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Transfer Proof & Verification Notes */}
        <div className="space-y-6">
          {/* Transfer Proof Card */}
          <div className="p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-cetiya-blue-dark flex items-center gap-2">
                <FileText className="w-4 h-4 text-aryavamsa-gold-dark" />
                Bukti Transfer Rekening
              </h2>
              {donation.proof_display_url && (
                <a
                  href={donation.proof_display_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-cetiya-blue hover:underline font-semibold"
                >
                  <span>Buka Penuh</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="relative w-full h-72 rounded-2xl bg-zinc-900 border border-border-subtle overflow-hidden flex items-center justify-center">
              {donation.proof_display_url ? (
                <Image
                  src={donation.proof_display_url}
                  alt="Bukti Transfer"
                  fill
                  className="object-contain"
                  unoptimized
                />
              ) : (
                <div className="text-center text-zinc-400 text-xs">
                  Tidak ada file bukti transfer terlampir.
                </div>
              )}
            </div>
          </div>

          {/* Verification Notes / History */}
          {donation.verifications && donation.verifications.length > 0 && (
            <div className="p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-3">
              <h3 className="font-serif text-base font-bold text-cetiya-blue-dark flex items-center gap-2">
                <History className="w-4 h-4 text-purple-600" />
                Catatan Verifikasi dari Pengurus
              </h3>
              <div className="space-y-2">
                {donation.verifications.map((v) => (
                  <div
                    key={v.id}
                    className="p-3 rounded-xl bg-surface-muted/50 border border-border-subtle text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center text-[11px] text-foreground/60">
                      <span className="font-semibold text-foreground">
                        Status: {v.previous_status} &rarr; {v.new_status}
                      </span>
                      <span>{formatDateTimeIndo(v.created_at)}</span>
                    </div>
                    {v.notes && (
                      <p className="text-foreground/80 font-medium">
                        &quot;{v.notes}&quot;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
