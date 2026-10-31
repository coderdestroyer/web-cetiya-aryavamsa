import Image from 'next/image'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { getPublicCampaigns, getPublicPaymentMethods } from '@/lib/public/actions'
import {
  Heart,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Sparkles,
  QrCode,
  CheckCircle2,
} from 'lucide-react'

export const revalidate = 60

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

export default async function DonasiPage() {
  const [campaigns, paymentMethods] = await Promise.all([
    getPublicCampaigns(),
    getPublicPaymentMethods(),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Header Hero */}
        <section className="bg-surface border-b border-border-subtle py-12 md:py-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-aryavamsa-gold/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-foreground/60 mb-4 font-sans">
              <Link href="/" className="hover:text-cetiya-blue transition-colors">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground font-semibold">Program Donasi</span>
            </div>

            <div className="max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
                <Heart className="w-3.5 h-3.5 text-aryavamsa-gold" />
                Dana Paramita & Kebajikan
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-cetiya-blue-dark">
                Program Donasi & Penyaluran Dana
              </h1>
              <p className="font-sans text-sm sm:text-base text-foreground/80 leading-relaxed">
                Menanam kebajikan melalui penyaluran dana untuk operasional dhammasala, sarana puja altar, pendidikan moralitas anak, serta jubah dan kebutuhan Bhikkhu Sangha.
              </p>
            </div>
          </div>
        </section>

        {/* 4 Steps Guide */}
        <section className="py-8 bg-surface-muted/50 border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-xs font-sans">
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
                <span className="text-foreground/80 font-medium leading-tight">Kirim Bukti Transfer</span>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border-subtle shadow-2xs">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">4</span>
                <span className="text-foreground/80 font-medium leading-tight">Verifikasi Manual Bendahara</span>
              </div>
            </div>
          </div>
        </section>

        {/* Campaign List Grid */}
        <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-border-subtle">
            <h2 className="text-base sm:text-lg font-bold text-cetiya-blue-dark font-serif">
              Daftar Program Dana yang Sedang Berjalan
            </h2>
            <span className="text-xs text-foreground/60">
              {campaigns.length} Program Aktif
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {campaigns.map((camp) => {
              const hasTarget = camp.target_amount && camp.target_amount > 0
              const percent = hasTarget
                ? Math.min(100, Math.round((camp.current_amount / (camp.target_amount || 1)) * 100))
                : 100

              return (
                <div
                  key={camp.id}
                  className="flex flex-col rounded-2xl border border-border-subtle bg-surface overflow-hidden shadow-xs hover:shadow-xl hover:border-aryavamsa-gold/60 transition-all duration-300"
                >
                  {/* Image Frame */}
                  <div className="relative aspect-[16/9] w-full bg-surface-muted border-b border-border-subtle">
                    <Image
                      src={camp.image_url || '/images/dana_paramita.jpg'}
                      alt={camp.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-surface/95 backdrop-blur-md text-buddha-bronze border border-aryavamsa-gold/30 shadow-2xs">
                      {camp.category || 'Program Dana'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark line-clamp-1">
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

                    {/* Detail CTA */}
                    <Link
                      href={`/donasi/${camp.slug}`}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-cetiya-blue hover:text-white text-cetiya-blue border border-border-subtle transition-all duration-200 shadow-2xs group-hover:border-cetiya-blue/40"
                    >
                      <span>Lihat Rincian & Salurkan Dana</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Payment Methods Section */}
          <div className="mt-16 p-8 rounded-3xl bg-surface border-2 border-aryavamsa-gold/30 shadow-md space-y-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-serif text-xl font-bold text-cetiya-blue-dark">
                Daftar Rekening & Kanal Pembayaran Resmi
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paymentMethods.map((pm) => (
                <div
                  key={pm.id}
                  className="p-5 rounded-2xl bg-surface-muted border border-border-subtle flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-buddha-bronze uppercase tracking-wider">
                      {pm.bank_name}
                    </span>
                    <div className="font-mono text-xl font-bold text-cetiya-blue-dark">
                      {pm.account_number}
                    </div>
                    <div className="text-xs text-foreground/75">
                      Atas Nama: <strong className="text-foreground">{pm.account_holder}</strong>
                    </div>
                  </div>

                  {pm.instructions && (
                    <p className="text-xs text-foreground/65 leading-relaxed">
                      {pm.instructions}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="text-xs text-foreground/70 flex items-center gap-2 pt-2 border-t border-border-subtle">
              <CheckCircle2 className="w-4 h-4 text-aryavamsa-gold-dark shrink-0" />
              <span>
                Setiap donasi diverifikasi oleh Bendahara Cetiya Aryavamsa dan tercatat secara transparan pada Buku Kas Umum.
              </span>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
