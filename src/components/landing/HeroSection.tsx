import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Heart, MapPin, Clock, Sparkles, ChevronRight, ShieldCheck } from 'lucide-react'

interface HeroSectionProps {
  isDonationEnabled?: boolean
}

export function HeroSection({ isDonationEnabled = true }: HeroSectionProps) {
  return (
    <section id="beranda" className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24 bg-background">
      {/* Background ambient warm gold & soft light glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-aryavamsa-gold/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 right-10 w-[300px] h-[300px] bg-aryavamsa-gold-pale/50 blur-[100px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Clean & Bright Serene Message */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-aryavamsa-gold-pale/90 text-buddha-bronze border border-aryavamsa-gold/30 text-xs font-sans font-semibold tracking-wide uppercase shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold fill-aryavamsa-gold/30 shrink-0" />
              <span>Namo Buddhaya &bull; Selamat Datang di Cetiya Aryavamsa</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-cetiya-blue-dark leading-[1.18]">
              Ruang Hening Merawat{' '}
              <span className="text-aryavamsa-gold-dark underline decoration-aryavamsa-gold/40 decoration-wavy decoration-1 underline-offset-6">
                Kebijaksanaan
              </span>{' '}
              & Batin yang Damai
            </h1>

            {/* Subheading */}
            <p className="font-sans text-base sm:text-lg text-foreground/85 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Cetiya Aryavamsa hadir sebagai wadah spiritual yang teduh dan ramah untuk pelaksanaan puja bakti, meditasi kesadaran penuh, pendalaman Dhamma, serta ladang penanaman kebajikan bersama.
            </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1 font-sans">
                <Link
                  href="#kegiatan"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-cetiya-blue hover:bg-cetiya-blue-light text-white font-medium text-sm transition-all shadow-sm shadow-cetiya-blue/20 hover:shadow-md active:scale-98"
                >
                  <Calendar className="w-4 h-4 text-aryavamsa-gold-light" />
                  <span>Jadwal Kebaktian Rutin</span>
                  <ChevronRight className="w-4 h-4 opacity-75" />
                </Link>
                {isDonationEnabled ? (
                  <Link
                    href="#program-dana"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface hover:bg-surface-muted text-cetiya-blue-dark border border-border-subtle hover:border-aryavamsa-gold font-medium text-sm transition-all shadow-2xs hover:shadow-xs active:scale-98"
                  >
                    <Heart className="w-4 h-4 text-aryavamsa-gold fill-aryavamsa-gold/20" />
                    <span>Program Dana Paramita</span>
                  </Link>
                ) : (
                  <Link
                    href="#tentang"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface hover:bg-surface-muted text-cetiya-blue-dark border border-border-subtle hover:border-aryavamsa-gold font-medium text-sm transition-all shadow-2xs hover:shadow-xs active:scale-98"
                  >
                    <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark" />
                    <span>Mengenal Cetiya Aryavamsa</span>
                  </Link>
                )}
              </div>

            {/* Quick Micro-Info Pills */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs font-sans text-foreground/75 border-t border-border-subtle">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-aryavamsa-gold-pale flex items-center justify-center border border-aryavamsa-gold/30">
                  <Clock className="w-3.5 h-3.5 text-aryavamsa-gold-dark shrink-0" />
                </div>
                <span>Puja Bakti: <strong>Setiap Minggu 10.00 WIB</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-aryavamsa-gold-pale flex items-center justify-center border border-aryavamsa-gold/30">
                  <MapPin className="w-3.5 h-3.5 text-aryavamsa-gold-dark shrink-0" />
                </div>
                <span>Dhammasala Utama Cetiya Aryavamsa</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </div>
                <span>Terbuka untuk Umum & Simpatisan</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Image with Clean Luminous Light Frame */}
          <div className="lg:col-span-5">
            <div className="relative group p-2.5 rounded-3xl bg-surface border-2 border-aryavamsa-gold/30 shadow-lg transition-all duration-300 hover:border-aryavamsa-gold/60 hover:shadow-xl max-w-md mx-auto lg:max-w-none">
              {/* Image Container with crisp presentation */}
              <div className="relative aspect-[4/5] sm:aspect-[4/5] w-full rounded-2xl overflow-hidden bg-surface-muted shadow-inner">
                <Image
                  src="/images/cetiya_hero2.jpeg"
                  alt="Altar Sakyamuni Buddha Cetiya Aryavamsa"
                  fill
                  className="object-cover object-center group-hover:scale-103 transition-transform duration-700 ease-out"
                  priority
                  sizes="(max-width: 768px) 100vw, 45vw"
                />
                
                {/* Subtle soft gradient only at the very bottom edge for text readability */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-buddha-bronze/85 via-buddha-bronze/40 to-transparent" />
                
                {/* Floating Top Badge */}
                <div className="absolute top-3.5 left-3.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/90 backdrop-blur-md text-cetiya-blue-dark border border-aryavamsa-gold/30 text-[11px] font-sans font-semibold shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Dhammasala Utama
                  </span>
                </div>

                {/* Overlaid Image Description & Caption */}
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
                  <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight text-white drop-shadow-xs">
                    Altar Sakyamuni Buddha
                  </h3>
                  <p className="font-sans text-xs text-zinc-100 mt-0.5 line-clamp-1 font-normal">
                    Pusat puja bakti, meditasi batin, dan pelafalan paritta suci.
                  </p>
                </div>
              </div>

              {/* Light Sub-Card Footer */}
              <div className="pt-3 px-2 pb-1 flex items-center justify-between text-xs font-sans text-foreground/75">
                <span className="font-medium text-buddha-bronze">Suasana Teduh & Sakral</span>
                <span className="text-aryavamsa-gold-dark font-semibold">Kapasitas 120 Umat</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
