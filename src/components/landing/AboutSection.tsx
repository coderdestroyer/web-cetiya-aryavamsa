import Image from 'next/image'
import Link from 'next/link'
import { Sparkles, Sun, Compass, HeartHandshake, ArrowRight, BookOpen } from 'lucide-react'

export function AboutSection() {
  const pillars = [
    {
      icon: Sun,
      title: 'Sila (Moralitas Luhur)',
      description: 'Menumbuhkan ucapan, pikiran, dan tindakan yang bajik berlandaskan Pancasila Buddhis dalam kehidupan sehari-hari.',
      badge: 'Landasan Hidup',
    },
    {
      icon: Compass,
      title: 'Samadhi (Ketenangan Batin)',
      description: 'Melatih konsentrasi dan kejernihan pikiran melalui praktik meditasi pernapasan (*Anapanasati*) dan kesadaran penuh.',
      badge: 'Latihan Meditasi',
    },
    {
      icon: BookOpen,
      title: 'Panna (Kebijaksanaan Dhamma)',
      description: 'Mendalami ajaran Buddha yang menuntun pada pemahaman benar, welas asih, dan kebebasan dari penderitaan batin.',
      badge: 'Pengetahuan Sejati',
    },
  ]

  return (
    <section id="tentang" className="py-16 md:py-24 border-t border-border-subtle bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-sans font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
            <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold" />
            Sambutan & Profil Cetiya
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Mewujudkan Ketenangan Batin & Kebajikan Berkelanjutan
          </h2>
          <p className="font-sans text-sm sm:text-base text-foreground/80">
            Cetiya Aryavamsa didirikan sebagai sarana berkumpulnya umat dan simpatisan untuk mempraktikkan Buddha Dhamma secara murni, bersahaja, dan penuh persaudaraan.
          </p>
        </div>

        {/* 3 Pillars of Practice */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-14 font-sans">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon
            return (
              <div
                key={idx}
                className="group relative flex flex-col p-6 rounded-2xl border border-border-subtle bg-background/50 hover:bg-surface hover:border-aryavamsa-gold/60 shadow-xs hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-aryavamsa-gold-pale flex items-center justify-center border border-aryavamsa-gold/35 text-aryavamsa-gold-dark group-hover:scale-105 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-semibold text-buddha-bronze/70 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-surface border border-border-subtle">
                    {pillar.badge}
                  </span>
                </div>

                <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark mb-2 group-hover:text-aryavamsa-gold-dark transition-colors">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-foreground/75 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            )
          })}
        </div>

        {/* Welcome Message Card */}
        <div className="rounded-3xl border border-border-subtle bg-surface-muted/40 p-6 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-aryavamsa-gold/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-aryavamsa-gold-dark uppercase tracking-wider">
                <HeartHandshake className="w-4 h-4 text-aryavamsa-gold" />
                <span>Pesan Pengurus Cetiya</span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-cetiya-blue-dark">
                &ldquo;Pintu Dhammasala Selalu Terbuka Lebar untuk Setiap Insan yang Mencari Kebajikan&rdquo;
              </h3>
              <p className="font-sans text-xs sm:text-sm text-foreground/80 leading-relaxed font-normal">
                Di tengah dinamika dan kesibukan duniawi yang serba cepat, Cetiya Aryavamsa menyediakan tempat untuk jeda, menenangkan batin, dan menyiram benih-benih kebajikan. Baik Anda yang sudah lama mempraktikkan Dhamma maupun simpatisan yang baru pertama kali ingin belajar meditasi, kehadiran Anda selalu kami sambut dengan kehangatan dan ketulusan.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <div className="text-xs font-sans text-foreground/70">
                  <span className="font-semibold text-cetiya-blue-dark block">Pengurus Yayasan Cetiya Aryavamsa</span>
                  <span>Sekretariat Pembinaan Umat & Program Rohani</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col justify-center items-center text-center p-6 rounded-2xl bg-surface border border-border-subtle shadow-xs">
              <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-aryavamsa-gold/40 mb-3 bg-surface">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Cetiya Aryavamsa"
                  fill
                  className="object-cover"
                />
              </div>
              <h4 className="font-serif font-bold text-base text-cetiya-blue-dark">
                Kunjungi Dhammasala Kami
              </h4>
              <p className="font-sans text-xs text-foreground/75 mt-1 mb-4 leading-relaxed">
                Jln Bz. Hamid, Gg. Rapi Blok D8-9, Titi Kuning, Kec. Medan Johor, Kota Medan. Buka setiap hari untuk kunjungan ibadah dan doa persembahan.
              </p>
              <Link
                href="#kegiatan"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold transition-all shadow-xs"
              >
                <span>Lihat Jadwal Kunjungan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
