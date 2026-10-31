'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  CreditCard,
  QrCode,
  FileCheck,
  Copy,
  Check,
} from 'lucide-react'
import { submitPublicDonationAction, type PublicCampaignItem, type PublicPaymentMethodItem } from '@/lib/public/actions'

interface DonationSubmissionFormProps {
  campaign: PublicCampaignItem
  paymentMethods: PublicPaymentMethodItem[]
}

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000, 1000000, 2500000]

export function DonationSubmissionForm({ campaign, paymentMethods }: DonationSubmissionFormProps) {
  const router = useRouter()
  const [selectedMethodId, setSelectedMethodId] = useState<string>(paymentMethods[0]?.id || '')
  const [amount, setAmount] = useState<number | string>('')
  const [donorName, setDonorName] = useState('')
  const [donorPhone, setDonorPhone] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [userNote, setUserNote] = useState('')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [proofPreview, setProofPreview] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successResult, setSuccessResult] = useState<{
    referenceNumber: string
    message: string
  } | null>(null)
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null)

  const selectedMethod = paymentMethods.find((m) => m.id === selectedMethodId) || paymentMethods[0]

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedAccount(text)
    setTimeout(() => setCopiedAccount(null), 2500)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Ukuran file bukti transfer maksimal 8MB.')
      return
    }

    setProofFile(file)
    const previewUrl = URL.createObjectURL(file)
    setProofPreview(previewUrl)
    setErrorMsg(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!donorName.trim()) {
      setErrorMsg('Nama donatur wajib diisi.')
      return
    }

    const numAmount = Number(amount)
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg('Silakan tentukan nominal donasi yang valid.')
      return
    }

    if (!proofFile) {
      setErrorMsg('Mohon lampirkan foto / tangkapan layar bukti transfer.')
      return
    }

    setLoading(true)

    const formData = new FormData()
    formData.append('campaign_id', campaign.id)
    if (selectedMethodId) formData.append('payment_method_id', selectedMethodId)
    formData.append('donor_name', donorName)
    if (donorPhone) formData.append('donor_phone', donorPhone)
    if (donorEmail) formData.append('donor_email', donorEmail)
    formData.append('amount', numAmount.toString())
    if (userNote) formData.append('user_note', userNote)
    formData.append('proof_file', proofFile)

    try {
      const res = await submitPublicDonationAction(formData)

      if (!res.success) {
        if (res.requireLogin) {
          setErrorMsg(res.message)
          setTimeout(() => {
            router.push(`/login?redirect=/donasi/${campaign.slug}`)
          }, 1500)
        } else {
          setErrorMsg(res.message)
        }
        setLoading(false)
        return
      }

      setSuccessResult({
        referenceNumber: res.referenceNumber || '',
        message: res.message,
      })
    } catch (err: any) {
      setErrorMsg(err?.message || 'Terjadi kesalahan sistem saat mengirimkan data donasi.')
    } finally {
      setLoading(false)
    }
  }

  if (successResult) {
    return (
      <div className="rounded-3xl border-2 border-emerald-500/40 bg-surface p-6 sm:p-8 text-center space-y-5 shadow-lg">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            Konfirmasi Berhasil Terkirim
          </span>
          <h3 className="font-serif text-2xl font-bold text-cetiya-blue-dark">
            Anumodana atas Kebajikan Anda!
          </h3>
          <p className="text-xs sm:text-sm text-foreground/80 max-w-md mx-auto leading-relaxed">
            {successResult.message}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-surface-muted border border-border-subtle max-w-sm mx-auto text-left space-y-1.5 font-mono text-xs">
          <div className="flex justify-between">
            <span className="text-foreground/60">Nomor Referensi:</span>
            <strong className="text-cetiya-blue-dark">{successResult.referenceNumber}</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Program:</span>
            <span className="font-sans truncate text-foreground font-medium">{campaign.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground/60">Nominal:</span>
            <strong className="text-aryavamsa-gold-dark">
              Rp {Number(amount).toLocaleString('id-ID')}
            </strong>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => {
              setSuccessResult(null)
              setAmount('')
              setProofFile(null)
              setProofPreview(null)
              setUserNote('')
            }}
            className="px-5 py-2.5 rounded-xl border border-border-subtle hover:bg-surface-muted text-xs font-semibold text-foreground transition-all cursor-pointer"
          >
            Kirim Donasi Lainnya
          </button>
          <button
            type="button"
            onClick={() => router.push('/dashboard/donasi')}
            className="px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            Lihat Status di Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 1. Payment Account Selector & Details */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border-2 border-aryavamsa-gold/30 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-aryavamsa-gold-dark" />
          <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
            1. Rekening Penyaluran Dana
          </h3>
        </div>

        {paymentMethods.length > 1 && (
          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((pm) => (
              <button
                type="button"
                key={pm.id}
                onClick={() => setSelectedMethodId(pm.id)}
                className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                  selectedMethod?.id === pm.id
                    ? 'border-aryavamsa-gold bg-aryavamsa-gold-pale/60 text-buddha-bronze shadow-xs'
                    : 'border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80'
                }`}
              >
                <div className="font-serif text-sm font-bold truncate">{pm.bank_name}</div>
                <div className="font-mono text-[11px] text-foreground/70">{pm.account_number}</div>
              </button>
            ))}
          </div>
        )}

        {selectedMethod && (
          <div className="p-4 rounded-2xl bg-surface-muted border border-border-subtle space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-buddha-bronze/70">
                  {selectedMethod.bank_name}
                </span>
                <div className="font-mono text-lg font-bold text-cetiya-blue-dark tracking-tight">
                  {selectedMethod.account_number}
                </div>
                <div className="text-xs text-foreground/75">
                  a.n. <strong className="text-foreground">{selectedMethod.account_holder}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(selectedMethod.account_number.replace(/\D/g, ''))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors cursor-pointer self-start sm:self-center"
              >
                {copiedAccount === selectedMethod.account_number.replace(/\D/g, '') ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Salin No</span>
                  </>
                )}
              </button>
            </div>

            {selectedMethod.qr_image_url && (
              <div className="pt-3 border-t border-border-subtle flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-border-subtle bg-white p-1 shrink-0">
                  <Image
                    src={selectedMethod.qr_image_url}
                    alt="QRIS Cetiya"
                    fill
                    className="object-contain"
                  />
                </div>
                <p className="text-xs text-foreground/75 leading-relaxed">
                  Pindai barcode QRIS resmi di atas menggunakan aplikasi e-wallet atau mobile banking Anda.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Amount Selection */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
          2. Nominal Donasi
        </h3>

        <div className="grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS.map((amt) => (
            <button
              type="button"
              key={amt}
              onClick={() => setAmount(amt)}
              className={`py-2 px-1 text-xs rounded-xl border font-semibold transition-all cursor-pointer ${
                Number(amount) === amt
                  ? 'border-aryavamsa-gold bg-aryavamsa-gold-pale text-buddha-bronze shadow-2xs'
                  : 'border-border-subtle bg-surface hover:bg-surface-muted text-foreground/80'
              }`}
            >
              Rp {amt.toLocaleString('id-ID')}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground/75">Atau Masukkan Nominal Sendiri (Rp)</label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-foreground/60">
              Rp
            </span>
            <input
              type="number"
              min="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Contoh: 150000"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-subtle bg-surface text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold transition-all"
            />
          </div>
        </div>
      </div>

      {/* 3. Donor Identity */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
          3. Identitas & Pelimpahan Jasa
        </h3>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-foreground/80">Nama Donatur / Atas Nama *</label>
            <input
              type="text"
              required
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Nama pribadi / keluarga / nama spiritual"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-foreground/80">Nomor WhatsApp / HP</label>
              <input
                type="tel"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                placeholder="0812xxxxxxx"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground/80">Email</label>
              <input
                type="email"
                value={donorEmail}
                onChange={(e) => setDonorEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-foreground/80">Pesan Doa / Pelimpahan Jasa (Pattidana)</label>
            <textarea
              rows={2}
              value={userNote}
              onChange={(e) => setUserNote(e.target.value)}
              placeholder="Tuliskan doa kebajikan atau pelimpahan jasa untuk leluhur..."
              className="mt-1 w-full px-3.5 py-2 rounded-xl border border-border-subtle bg-surface text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold"
            />
          </div>
        </div>
      </div>

      {/* 4. Upload Transfer Proof */}
      <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border-subtle shadow-xs space-y-4">
        <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark">
          4. Lampirkan Bukti Transfer *
        </h3>

        <div className="border-2 border-dashed border-border-subtle hover:border-aryavamsa-gold rounded-2xl p-4 sm:p-6 text-center transition-all">
          <input
            type="file"
            id="proof-upload"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <label htmlFor="proof-upload" className="cursor-pointer block space-y-2">
            {proofPreview ? (
              <div className="space-y-3">
                <div className="relative aspect-[16/9] max-w-xs mx-auto rounded-xl overflow-hidden border border-border-subtle">
                  <Image
                    src={proofPreview}
                    alt="Pratinjau bukti transfer"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>{proofFile?.name}</span>
                </div>
                <p className="text-[11px] text-foreground/60">Klik untuk mengganti foto bukti transfer</p>
              </div>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-xs sm:text-sm font-semibold text-foreground">
                  Klik untuk mengunggah tangkapan layar bukti transfer
                </div>
                <p className="text-[11px] text-foreground/60">
                  Format PNG, JPG, JPEG (Maksimal 8MB)
                </p>
              </>
            )}
          </label>
        </div>
      </div>

      {/* Error alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 px-6 rounded-2xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-aryavamsa-gold/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memproses Bukti Donasi...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            <span>Kirim Konfirmasi Donasi Sekarang</span>
          </>
        )}
      </button>

      <p className="text-[11px] text-center text-foreground/65 leading-relaxed">
        Seluruh donasi yang masuk akan diverifikasi secara manual oleh Bendahara Cetiya demi menjaga akuntabilitas dan keterbukaan pembukuan kas.
      </p>
    </form>
  )
}
