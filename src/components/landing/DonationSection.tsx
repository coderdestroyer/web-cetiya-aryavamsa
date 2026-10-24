'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Copy, Check, QrCode, Building2, ShieldCheck, ArrowRight } from 'lucide-react'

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
    description: 'Mendukung kebutuhan listrik, air, lilin, dupa, bunga altar, dan pemeliharaan kenyamanan dhammasala.',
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
    description: 'Pengadaan modul Dhamma, buku cerita moral, perlengkapan belajar, dan snack kebajikan anak-anak.',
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
    <section id="program-dana" className="py-16 md:py-24 border-t border-zinc-200/70 dark:border-zinc-800/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold tracking-wide uppercase border border-amber-500/20">
            <Heart className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-amber-600/20" />
            Ladang Kebajikan (Dana Paramita)
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Program Dana Cetiya Aryavamsa
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Penyaluran dana kebajikan secara terbuka, amanah, dan terverifikasi manual oleh bendahara cetiya.
          </p>
        </div>

        {/* Campaign Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12">
          {campaigns.map((camp) => {
            const percent = Math.min(100, Math.round((camp.currentAmount / camp.targetAmount) * 100))
            return (
              <div
                key={camp.id}
                className="flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-background overflow-hidden shadow-sm hover:shadow-lg hover:border-amber-500/30 transition-all duration-300"
              >
                <div className="relative aspect-[16/9] w-full bg-zinc-100 dark:bg-zinc-900">
                  <Image
                    src={camp.image}
                    alt={camp.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 dark:bg-black/80 backdrop-blur-md text-amber-700 dark:text-amber-300 border border-amber-500/20">
                    {camp.category}
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-base sm:text-lg font-semibold text-foreground line-clamp-1">
                      {camp.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {camp.description}
                    </p>
                  </div>

                  {/* Progress Bar & Amount */}
                  <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-500">Terkumpul</span>
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        {formatCurrency(camp.currentAmount)}
                      </span>
                    </div>

                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-zinc-400">
                      <span>{percent}% tercapai</span>
                      <span>Target: {formatCurrency(camp.targetAmount)}</span>
                    </div>
                  </div>

                  <Link
                    href={`/donasi?campaign=${camp.id}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-amber-600 hover:text-white dark:hover:bg-amber-600 dark:hover:text-white text-foreground transition-colors"
                  >
                    <span>Salurkan Dana</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>

        {/* Official Bank Account & QRIS Box */}
        <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/20 dark:from-zinc-900 dark:via-zinc-900/80 dark:to-zinc-900 p-6 sm:p-8 max-w-4xl mx-auto shadow-sm">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Rekening Resmi Cetiya Aryavamsa
              </div>
              <h3 className="text-lg font-bold text-foreground">
                BCA: 546-088-9911
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Atas Nama: <strong className="text-foreground">YAYASAN CETIYA ARYAVAMSA</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => copyToClipboard('5460889911')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-foreground hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all cursor-pointer shadow-sm"
              >
                {copiedAccount === '5460889911' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-zinc-500" />
                    <span>Salin No. Rekening</span>
                  </>
                )}
              </button>

              <Link
                href="/donasi"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium shadow-sm transition-all"
              >
                <QrCode className="w-4 h-4" />
                <span>Lihat QRIS & Konfirmasi</span>
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
