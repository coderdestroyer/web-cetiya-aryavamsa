import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Heart, MapPin, Clock } from 'lucide-react'

export function HeroSection() {
  return (
    <section id="beranda" className="relative overflow-hidden pt-8 pb-16 md:pt-12 md:pb-24">
      {/* Background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-amber-500/10 dark:bg-amber-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Minimalist Text Content */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 text-xs font-semibold tracking-wide uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
              Namo Buddhaya &bull; Selamat Datang
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.15]">
              Ruang Hening Merawat{' '}
              <span className="text-amber-600 dark:text-amber-400">Kebijaksanaan</span> & Batin
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
              Cetiya Aryavamsa hadir sebagai wadah spiritual yang hangat untuk puja bakti, meditasi, pembelajaran Dhamma, dan ladang kebajikan bersama.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                href="#kegiatan"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-foreground text-background font-medium text-sm hover:opacity-90 transition-all shadow-sm"
              >
                <Calendar className="w-4 h-4 text-amber-400" />
                <span>Lihat Jadwal Kebaktian</span>
              </Link>
              <Link
                href="#program-dana"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 hover:border-amber-500/50 hover:bg-amber-500/5 text-foreground font-medium text-sm transition-all"
              >
                <Heart className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Program Dana</span>
              </Link>
            </div>

            {/* Quick Micro-Info Pills */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Puja Bakti Rutin: Setiap Minggu 09.00 WIB</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Dhammasala Cetiya Aryavamsa</span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Image Preview & Caption */}
          <div className="lg:col-span-6">
            <div className="relative group rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xl bg-zinc-100 dark:bg-zinc-900 transition-all duration-300 hover:shadow-amber-500/10">
              {/* Aspect Ratio Container */}
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/cetiya_hero.jpg"
                  alt="Dhammasala Utama Cetiya Aryavamsa"
                  fill
                  className="object-cover group-hover:scale-102 transition-transform duration-700 ease-out"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              </div>

              {/* Overlaid Image Description & Caption */}
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white backdrop-blur-[2px]">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/20 backdrop-blur-md text-[11px] font-medium tracking-wide uppercase text-amber-200 mb-2">
                  Dhammasala Utama
                </div>
                <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                  Altar Sakyamuni Buddha Cetiya Aryavamsa
                </h3>
                <p className="text-xs sm:text-sm text-zinc-200 mt-1 line-clamp-2 font-normal">
                  Suasana damai dan tenang untuk puja bakti, pelafalan paritta, serta meditasi harian umat.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
