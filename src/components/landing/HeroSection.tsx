import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Heart, MapPin, Clock } from 'lucide-react'

export function HeroSection() {
  return (
    <section id="beranda" className="relative overflow-hidden pt-10 pb-16 md:pt-16 md:pb-24 bg-background">
      {/* Background ambient warm gold glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-aryavamsa-gold/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Minimalist Text Content */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze border border-aryavamsa-gold/35 text-xs font-sans font-semibold tracking-wide uppercase shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-aryavamsa-gold" />
              Namo Buddhaya &bull; Selamat Datang di Cetiya Aryavamsa
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-cetiya-blue-dark leading-[1.18]">
              Ruang Hening Merawat{' '}
              <span className="text-aryavamsa-gold">Kebijaksanaan</span> & Batin
            </h1>

            <p className="font-sans text-base sm:text-lg text-foreground/80 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Cetiya Aryavamsa hadir sebagai wadah spiritual yang teduh untuk pelaksanaan puja bakti, latihan meditasi, pembelajaran Dhamma, serta ladang kebajikan bersama.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2 font-sans">
              <Link
                href="#kegiatan"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-cetiya-blue hover:bg-cetiya-blue-light text-white font-medium text-sm transition-all shadow-sm shadow-cetiya-blue/20"
              >
                <Calendar className="w-4 h-4 text-aryavamsa-gold-light" />
                <span>Jadwal Kebaktian Rutin</span>
              </Link>
              <Link
                href="#program-dana"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface hover:bg-surface-muted text-cetiya-blue border border-border-subtle hover:border-aryavamsa-gold font-medium text-sm transition-all shadow-xs"
              >
                <Heart className="w-4 h-4 text-aryavamsa-gold" />
                <span>Program Dana Paramita</span>
              </Link>
            </div>

            {/* Quick Micro-Info Pills */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs font-sans text-foreground/70 border-t border-border-subtle">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                <span>Puja Bakti Rutin: <strong>Minggu 09.00 WIB</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                <span>Dhammasala Cetiya Aryavamsa</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Image Preview & Caption */}
          <div className="lg:col-span-6">
            <div className="relative group rounded-3xl overflow-hidden border-2 border-aryavamsa-gold/30 shadow-xl bg-surface transition-all duration-300 hover:border-aryavamsa-gold/50">
              {/* Aspect Ratio Container */}
              <div className="relative aspect-[16/10] w-full bg-surface-muted">
                <Image
                  src="/images/cetiya_hero.jpg"
                  alt="Dhammasala Utama Cetiya Aryavamsa"
                  fill
                  className="object-cover group-hover:scale-102 transition-transform duration-700 ease-out"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cetiya-blue-dark/85 via-cetiya-blue-dark/25 to-transparent" />
              </div>

              {/* Overlaid Image Description & Caption */}
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white backdrop-blur-[2px]">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-md text-[10px] font-sans font-semibold tracking-wider uppercase text-aryavamsa-gold-light mb-1.5">
                  Dhammasala Utama
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-white">
                  Altar Sakyamuni Buddha Cetiya Aryavamsa
                </h3>
                <p className="font-sans text-xs sm:text-sm text-zinc-100 mt-1 line-clamp-2 font-normal leading-relaxed">
                  Ruang sakral yang damai untuk puja bakti, pelafalan paritta suci, serta latihan meditasi hening umat.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
