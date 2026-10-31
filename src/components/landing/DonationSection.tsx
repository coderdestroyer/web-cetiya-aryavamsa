'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Copy, Check, QrCode, ShieldCheck, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react'
import type { PublicCampaignItem, PublicPaymentMethodItem } from '@/lib/public/actions'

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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedAccount(text)
    setTimeout(() => setCopiedAccount(null), 2500)
  }

  const items = campaigns.slice(0, 3)
  const primaryPayment = paymentMethods[0] || {
    bank_name: 'BCA (Bank Central Asia)',
    account_number: '546-088-9911',
    account_holder: 'YAYASAN CETIYA ARYAVAMSA',
  }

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

        {/* Official Bank Account & QRIS Card (Luminous Bright Theme) */}
        <div className="rounded-3xl border-2 border-aryavamsa-gold/40 bg-surface p-6 sm:p-8 max-w-4xl mx-auto shadow-md relative overflow-hidden">
          {/* Subtle warm glow background */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-aryavamsa-gold/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-6 font-sans relative">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Rekening Resmi Yayasan Cetiya Aryavamsa</span>
              </div>
              <h3 className="font-mono text-xl sm:text-2xl font-bold text-cetiya-blue-dark tracking-tight">
                {primaryPayment.bank_name}: {primaryPayment.account_number}
              </h3>
              <p className="text-xs text-foreground/80">
                Atas Nama: <strong className="text-cetiya-blue-dark">{primaryPayment.account_holder}</strong>
              </p>
              <p className="text-[11px] text-foreground/65 flex items-center justify-center md:justify-start gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-aryavamsa-gold-dark shrink-0" />
                <span>Verifikasi manual oleh bendahara menjamin setiap dana tercatat akurat di Buku Kas Umum.</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => copyToClipboard(primaryPayment.account_number.replace(/\D/g, ''))}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface-muted hover:border-aryavamsa-gold transition-all cursor-pointer shadow-xs active:scale-98"
              >
                {copiedAccount === primaryPayment.account_number.replace(/\D/g, '') ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Nomor Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-aryavamsa-gold-dark" />
                    <span>Salin No. Rekening</span>
                  </>
                )}
              </button>

              <Link
                href="/donasi"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-sm shadow-cetiya-blue/20 transition-all active:scale-98"
              >
                <QrCode className="w-4 h-4 text-aryavamsa-gold-light" />
                <span>Lihat QRIS & Konfirmasi</span>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
