'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Copy, Check, QrCode, ShieldCheck, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react'
import type { PublicCampaignItem, PublicPaymentMethodItem } from '@/lib/public/actions'
import { QrCodeModal } from '@/components/donation/QrCodeModal'
import { EmptyState } from '@/components/ui/EmptyState'

interface DonationSectionProps {
  campaigns?: PublicCampaignItem[]
  paymentMethods?: PublicPaymentMethodItem[]
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

export function DonationSection({ campaigns = [], paymentMethods = [] }: DonationSectionProps) {
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null)
  const [isQrModalOpen, setIsQrModalOpen] = useState(false)

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedAccount(text)
    setTimeout(() => setCopiedAccount(null), 2500)
  }

  const items = campaigns.slice(0, 3)

  // Fallback defaults if no active methods exist in database
  const activeMethods = paymentMethods.length > 0 ? paymentMethods : [
    {
      id: 'default-pay-1',
      bank_name: 'Bank Central Asia (BCA)',
      account_holder: 'YAYASAN CETIYA ARYAVAMSA',
      account_number: '546-088-9911',
      qr_image_url: null,
      instructions: 'Transfer melalui ATM, Mobile Banking, atau Internet Banking ke rekening resmi Cetiya Aryavamsa.',
      is_active: true,
      display_order: 1,
    },
    {
      id: 'default-pay-2',
      bank_name: 'QRIS Cetiya Aryavamsa',
      account_holder: 'YAYASAN CETIYA ARYAVAMSA',
      account_number: 'NMID: ID102003889123',
      qr_image_url: '/logo.jpeg',
      instructions: 'Pindai barcode QRIS melalui aplikasi e-wallet (GoPay, OVO, Dana) atau mobile banking Anda.',
      is_active: true,
      display_order: 2,
    },
  ]

  // Filter QRIS payment method
  const qrisMethod =
    activeMethods.find(
      (m) => Boolean(m.qr_image_url) || m.bank_name.toLowerCase().includes('qris')
    ) || {
      id: 'default-qris',
      bank_name: 'QRIS Cetiya Aryavamsa',
      account_holder: 'YAYASAN CETIYA ARYAVAMSA',
      account_number: 'NMID: ID102003889123',
      qr_image_url: '/logo.jpeg',
      instructions: 'Pindai barcode QRIS resmi melalui aplikasi m-Banking atau dompet digital Anda.',
      is_active: true,
      display_order: 99,
    }

  // Filter available bank accounts (excluding pure QRIS barcodes)
  const bankMethods = activeMethods.filter(
    (m) =>
      !m.bank_name.toLowerCase().includes('qris') &&
      !m.account_number.toLowerCase().includes('nmid')
  )

  const finalBankMethods = bankMethods.length > 0 ? bankMethods : [activeMethods[0]]

  return (
    <section id="program-dana" className="py-16 md:py-24 border-t border-border-subtle bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Heart className="w-3.5 h-3.5 text-aryavamsa-gold" />
              Dana Paramita & Kebajikan
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Ladang Kebajikan & Penyaluran Dana
            </h2>
            <p className="font-sans text-sm sm:text-base text-foreground/80">
              Mari bersama memupuk benih kebajikan (Kusala Kamma) demi mendukung kelestarian Buddhasasana dan sarana ibadah umat.
            </p>
          </div>

          <Link
            href="/donasi"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors shrink-0 group font-sans"
          >
            <span>Semua Program Donasi</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 4 Step Workflow Infographic */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-10 text-xs font-sans">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border-subtle shadow-2xs">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
            <span className="text-foreground/80 font-medium leading-tight">Pilih Program Donasi</span>
          </div>
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border-subtle shadow-2xs">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
            <span className="text-foreground/80 font-medium leading-tight">Transfer Rekening / QRIS</span>
          </div>
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border-subtle shadow-2xs">
            <span className="w-6 h-6 rounded-full bg-aryavamsa-gold text-white font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
            <span className="text-foreground/80 font-medium leading-tight">Konfirmasi & Bukti Transfer</span>
          </div>
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border-subtle shadow-2xs">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">4</span>
            <span className="text-foreground/80 font-medium leading-tight">Verifikasi Manual Bendahara</span>
          </div>
        </div>

        {/* Campaign Cards Grid */}
        {items.length === 0 ? (
          <div className="mb-12">
            <EmptyState
              icon={Heart}
              title="Belum Ada Program Donasi Khusus"
              description="Saat ini belum ada penggalangan dana program spesifik yang dibuka. Anda tetap dapat menyalurkan dana kebajikan umum melalui rekening resmi di bawah ini."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12 font-sans">
            {items.map((camp) => {
              const hasTarget = camp.target_amount && camp.target_amount > 0
              const percent = hasTarget
                ? Math.min(100, Math.round((camp.current_amount / (camp.target_amount || 1)) * 100))
                : 100

              return (
                <div
                  key={camp.id}
                  className="flex flex-col rounded-2xl border border-border-subtle bg-surface overflow-hidden shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
                >
                  {/* Image & Category */}
                  <div className="relative aspect-[16/9] w-full bg-surface-muted border-b border-border-subtle">
                    <Image
                      src={camp.image_url || '/images/dana_paramita.jpg'}
                      alt={camp.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface/95 backdrop-blur-md text-buddha-bronze border border-aryavamsa-gold/30 shadow-2xs">
                      {camp.category || 'Program Dana'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark line-clamp-1">
                        {camp.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                        {camp.description || 'Penyaluran dana kebajikan untuk mendukung kelestarian cetiya.'}
                      </p>
                    </div>

                    {/* Progress Bar & Amount */}
                    <div className="space-y-2.5 pt-3 border-t border-border-subtle">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-foreground/70">Dana Terverifikasi</span>
                        <span className="font-bold text-aryavamsa-gold-dark">
                          {formatCurrency(camp.current_amount)}
                        </span>
                      </div>

                      {hasTarget ? (
                        <>
                          <div className="w-full bg-surface-muted h-2.5 rounded-full overflow-hidden p-0.5 border border-border-subtle">
                            <div
                              className="bg-aryavamsa-gold h-full rounded-full transition-all duration-700 ease-out"
                              style={{ width: `${percent}%` }}
                            />
                          </div>

                          <div className="flex justify-between items-center text-[11px] text-foreground/60">
                            <span className="font-medium text-emerald-700">{percent}% tercapai</span>
                            <span>Target: {formatCurrency(camp.target_amount!)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-[11px] text-foreground/60 flex items-center justify-between">
                          <span className="text-emerald-700 font-medium">Program Berkelanjutan</span>
                          <span>Terbuka Umum</span>
                        </div>
                      )}
                    </div>

                    {/* Donate CTA */}
                    <Link
                      href={`/donasi/${camp.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-cetiya-blue hover:text-white text-cetiya-blue border border-border-subtle transition-all duration-200 shadow-2xs group-hover:border-cetiya-blue/40"
                    >
                      <span>Salurkan Dana Sekarang</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Official Bank Accounts & QRIS Card (Luminous Theme) */}
        <div className="rounded-3xl border-2 border-aryavamsa-gold/40 bg-surface p-6 sm:p-8 max-w-5xl mx-auto shadow-md relative overflow-hidden space-y-6">
          {/* Subtle warm glow background */}
          <div className="absolute -top-16 -right-16 w-52 h-52 bg-aryavamsa-gold/10 rounded-full blur-2xl pointer-events-none" />

          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Kanal Rekening Resmi Cetiya Aryavamsa</span>
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-cetiya-blue-dark">
                Rekening Transfer & Pembayaran QRIS Resmi
              </h3>
            </div>
            <Link
              href="/donasi"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs transition-all self-start sm:self-auto shrink-0"
            >
              <span>Konfirmasi Transfer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Grid: Bank Accounts & QRIS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Available Bank Accounts */}
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-buddha-bronze uppercase tracking-wider flex items-center justify-between">
                <span>Rekening Bank Tersedia</span>
                <span className="text-[11px] text-foreground/50 font-normal">
                  {finalBankMethods.length} Rekening
                </span>
              </div>

              <div className="space-y-2.5">
                {finalBankMethods.map((pm) => {
                  const cleanNumber = pm.account_number.replace(/\D/g, '')
                  const isCopied = copiedAccount === cleanNumber

                  return (
                    <div
                      key={pm.id}
                      className="p-4 rounded-2xl bg-surface-muted border border-border-subtle hover:border-aryavamsa-gold/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-aryavamsa-gold-dark tracking-wide uppercase block">
                          {pm.bank_name}
                        </span>
                        <div className="font-mono text-lg sm:text-xl font-bold text-cetiya-blue-dark tracking-tight">
                          {pm.account_number}
                        </div>
                        <div className="text-xs text-foreground/75">
                          Atas Nama: <strong className="text-cetiya-blue-dark">{pm.account_holder}</strong>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border-subtle">
                        <button
                          type="button"
                          onClick={() => copyToClipboard(cleanNumber)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-border-subtle hover:border-aryavamsa-gold text-xs font-semibold text-foreground hover:bg-surface-muted transition-all cursor-pointer shadow-2xs active:scale-98"
                          title="Salin Nomor Rekening"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-600 text-xs font-semibold">Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                              <span className="text-xs">Salin No. Rek</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Right: QRIS Section with Button to Open QR Code Modal */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="text-xs font-semibold text-buddha-bronze uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <QrCode className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                <span>Pembayaran QRIS Digital</span>
              </div>

              <div className="flex-1 p-5 rounded-2xl bg-gradient-to-br from-aryavamsa-gold-pale/60 via-surface-muted to-surface border border-aryavamsa-gold/40 flex flex-col justify-between space-y-4 shadow-2xs">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-aryavamsa-gold text-white text-[10px] font-bold tracking-wider uppercase shadow-2xs">
                      QRIS Nasional
                    </span>
                    <span className="text-[11px] text-foreground/60 font-medium">Bebas Biaya Admin</span>
                  </div>

                  <h4 className="font-serif text-base font-bold text-cetiya-blue-dark">
                    {qrisMethod.bank_name || 'QRIS Cetiya Aryavamsa'}
                  </h4>
                  <p className="text-xs text-foreground/75 leading-relaxed">
                    Mendukung seluruh m-Banking (BCA, Mandiri, BRI, BNI, dll.) serta dompet digital (GoPay, OVO, DANA, ShopeePay, LinkAja).
                  </p>
                </div>

                <div className="pt-3 border-t border-aryavamsa-gold/25 space-y-2">
                  <button
                    type="button"
                    onClick={() => setIsQrModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark active:bg-aryavamsa-gold-dark text-white text-xs font-bold transition-all shadow-xs hover:shadow-md cursor-pointer group"
                  >
                    <QrCode className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                    <span>Tampilkan QR Code QRIS</span>
                  </button>

                  <p className="text-[10px] text-foreground/60 text-center">
                    Klik untuk membuka dan memindai barcode QRIS resmi
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Verifikasi Note */}
          <div className="pt-3 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-foreground/65">
            <div className="flex items-center gap-1.5 text-center sm:text-left">
              <CheckCircle2 className="w-3.5 h-3.5 text-aryavamsa-gold-dark shrink-0" />
              <span>Setiap dana yang masuk diverifikasi langsung oleh bendahara demi akuntabilitas Kas Cetiya.</span>
            </div>
            <Link
              href="/donasi"
              className="text-cetiya-blue hover:text-cetiya-blue-dark font-semibold transition-colors underline decoration-border-subtle hover:decoration-cetiya-blue shrink-0"
            >
              Panduan & Konfirmasi Donasi &rarr;
            </Link>
          </div>
        </div>

      </div>

      {/* QR Code Modal Display */}
      {qrisMethod && (
        <QrCodeModal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          bankName={qrisMethod.bank_name}
          accountNumber={qrisMethod.account_number}
          accountHolder={qrisMethod.account_holder}
          qrImageUrl={qrisMethod.qr_image_url || '/logo.jpeg'}
          instructions={qrisMethod.instructions}
        />
      )}
    </section>
  )
}
