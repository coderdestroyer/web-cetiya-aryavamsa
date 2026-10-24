'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Copy, Check, QrCode, ShieldCheck, ArrowRight } from 'lucide-react'

interface CampaignItem {
  id: string
  title: string
  category: string
  description: string
  image: string
  targetAmount: number
  currentAmount: number
}

const campaigns: CampaignItem[] = [
  {
    id: '1',
    title: 'Dana Operasional & Altar Cetiya',
    category: 'Rutin Bulanan',
    description: 'Mendukung kebutuhan listrik, air, lilin, dupa, bunga segar altar, dan pemeliharaan kenyamanan dhammasala.',
    image: '/images/cetiya_hero.jpg',
    targetAmount: 15000000,
    currentAmount: 11250000,
  },
  {
    id: '2',
    title: 'Dana Sangha Dana & Jubah Kathina',
    category: 'Pemberian Suci',
    description: 'Penyediaan sarana jubah, obat-obatan, dan empat kebutuhan pokok bagi Bhikkhu Sangha.',
    image: '/images/dana_paramita.jpg',
    targetAmount: 25000000,
    currentAmount: 18400000,
  },
  {
    id: '3',
    title: 'Dana Pembinaan Sekolah Minggu Buddhis',
    category: 'Edukasi Dhamma',
    description: 'Pengadaan modul Dhamma, buku cerita kebajikan, perlengkapan belajar, dan apresiasi kebajikan anak-anak.',
    image: '/images/sekolah_minggu.jpg',
    targetAmount: 8000000,
    currentAmount: 5600000,
  },
]

export function DonationSection() {
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null)

  const copyToClipboard = (accountNo: string) => {
    navigator.clipboard.writeText(accountNo)
    setCopiedAccount(accountNo)
    setTimeout(() => setCopiedAccount(null), 2500)
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <section id="program-dana" className="py-16 md:py-24 border-t border-border-subtle bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
            <Heart className="w-3.5 h-3.5 text-aryavamsa-gold fill-aryavamsa-gold/20" />
            Ladang Kebajikan (Dana Paramita)
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Program Dana Cetiya Aryavamsa
          </h2>
          <p className="font-sans text-sm sm:text-base text-foreground/80">
            Penyaluran dana kebajikan secara terbuka, amanah, dan terverifikasi manual oleh bendahara cetiya.
          </p>
        </div>

        {/* Campaign Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12 font-sans">
          {campaigns.map((camp) => {
            const percent = Math.min(100, Math.round((camp.currentAmount / camp.targetAmount) * 100))
            return (
              <div
                key={camp.id}
                className="flex flex-col rounded-2xl border border-border-subtle bg-surface overflow-hidden shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
              >
                <div className="relative aspect-[16/9] w-full bg-surface-muted">
                  <Image
                    src={camp.image}
                    alt={camp.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface/90 backdrop-blur-md text-buddha-bronze border border-aryavamsa-gold/30 shadow-2xs">
                    {camp.category}
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-serif text-base sm:text-lg font-bold text-cetiya-blue-dark line-clamp-1">
                      {camp.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-foreground/75 line-clamp-2 leading-relaxed">
                      {camp.description}
                    </p>
                  </div>

                  {/* Progress Bar & Amount */}
                  <div className="space-y-2 pt-2 border-t border-border-subtle">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Terkumpul</span>
                      <span className="font-semibold text-aryavamsa-gold-dark">
                        {formatCurrency(camp.currentAmount)}
                      </span>
                    </div>

                    <div className="w-full bg-surface-muted h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-aryavamsa-gold h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-zinc-500">
                      <span>{percent}% tercapai</span>
                      <span>Target: {formatCurrency(camp.targetAmount)}</span>
                    </div>
                  </div>

                  <Link
                    href={`/donasi?campaign=${camp.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-cetiya-blue hover:text-white text-cetiya-blue border border-border-subtle transition-colors shadow-2xs"
                  >
                    <span>Salurkan Dana Sekarang</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>

        {/* Official Bank Account & QRIS Box */}
        <div className="rounded-3xl border-2 border-aryavamsa-gold/40 bg-gradient-to-r from-aryavamsa-gold-pale/60 via-surface to-aryavamsa-gold-pale/40 p-6 sm:p-8 max-w-4xl mx-auto shadow-md">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 font-sans">
            <div className="space-y-1.5 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-buddha-bronze">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Rekening Resmi Persembahan Cetiya
              </div>
              <h3 className="font-mono text-xl sm:text-2xl font-bold text-cetiya-blue-dark tracking-tight">
                BCA: 546-088-9911
              </h3>
              <p className="text-xs text-foreground/80">
                Atas Nama: <strong className="text-cetiya-blue-dark">YAYASAN CETIYA ARYAVAMSA</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => copyToClipboard('5460889911')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface-muted hover:border-aryavamsa-gold transition-all cursor-pointer shadow-xs"
              >
                {copiedAccount === '5460889911' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Tersalin!</span>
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-sm transition-all"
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
