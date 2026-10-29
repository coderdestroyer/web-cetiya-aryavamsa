import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Phone, Mail, Heart } from 'lucide-react'

export function Footer() {
  return (
    <footer id="tentang" className="border-t border-border-subtle bg-surface-muted text-foreground transition-colors font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Col 1: Cetiya Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-aryavamsa-gold/40 shrink-0 bg-surface shadow-xs">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Cetiya Aryavamsa"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl tracking-tight text-cetiya-blue-dark">
                  Cetiya <span className="text-aryavamsa-gold-dark">Aryavamsa</span>
                </h3>
                <p className="text-xs text-buddha-bronze/75 font-medium tracking-wide uppercase">
                  Wadah Kebajikan & Pembinaan Dhamma
                </p>
              </div>
            </div>

            <p className="text-sm text-foreground/80 max-w-sm leading-relaxed">
              Mewujudkan komunitas umat yang berlandaskan cinta kasih (*Metta*), belas kasih (*Karuna*), serta kebijaksanaan (*Panna*) dalam naungan Tiratana.
            </p>

            <div className="text-sm italic text-aryavamsa-gold-dark font-serif font-semibold">
              &ldquo;Sabbe Satta Bhavantu Sukhitatta &mdash; Semoga semua makhluk berbahagia.&rdquo;
            </div>
          </div>

          {/* Col 2: Navigasi Cepat */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-buddha-bronze">
              Navigasi Cepat
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#beranda" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="#tentang" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Tentang Cetiya
                </Link>
              </li>
              <li>
                <Link href="#kegiatan" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Jadwal Puja Bakti
                </Link>
              </li>
              <li>
                <Link href="#program-dana" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Program Dana Paramita
                </Link>
              </li>
              <li>
                <Link href="#berita" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Warta & Berita
                </Link>
              </li>
              <li>
                <Link href="#galeri" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Dokumentasi & Galeri
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                  Portal Pengurus (Login)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Kontak & Alamat */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-buddha-bronze">
              Sekretariat Cetiya
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-foreground/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-aryavamsa-gold shrink-0 mt-0.5" />
                <span>Jl. Aryavamsa No. 8, Cetiya Dhammasala</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                <span>+62 812-3456-7890 (Sekretariat)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                <span>info@cetiyaaryavamsa.org</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-foreground/60">
          <p>
            &copy; 2026 Cetiya Aryavamsa. Seluruh hak cipta dilindungi undang-undang.
          </p>
          <div className="flex items-center gap-1.5 text-buddha-bronze/80">
            <span>Dikelola dengan cinta kasih & integritas</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </div>
    </footer>
  )
}
