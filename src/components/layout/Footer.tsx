import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Phone, Mail, Heart } from 'lucide-react'

export function Footer() {
  return (
    <footer id="tentang" className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/40 text-foreground transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Col 1: Cetiya Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-full overflow-hidden border border-amber-500/30 shrink-0">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Cetiya Aryavamsa"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-semibold text-lg tracking-tight text-foreground">
                  Cetiya Aryavamsa
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Wadah Kebajikan & Pembinaan Dhamma
                </p>
              </div>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm leading-relaxed">
              Mewujudkan komunitas umat yang berlandaskan cinta kasih (*Metta*), belas kasih (*Karuna*), serta kebijaksanaan (*Panna*) dalam naungan Tiratana.
            </p>

            <div className="text-xs italic text-amber-700 dark:text-amber-400/90 font-serif">
              &ldquo;Sabbe Satta Bhavantu Sukhitatta &mdash; Semoga semua makhluk berbahagia.&rdquo;
            </div>
          </div>

          {/* Col 2: Navigasi Cepat */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Navigasi
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="#beranda" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="#kegiatan" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Jadwal Puja Bakti
                </Link>
              </li>
              <li>
                <Link href="#program-dana" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Program Dana Paramita
                </Link>
              </li>
              <li>
                <Link href="#galeri" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Dokumentasi & Galeri
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  Portal Pengurus (Login)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Kontak & Alamat */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Sekretariat
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Jl. Aryavamsa No. 8, Cetiya Dhammasala</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-600 shrink-0" />
                <span>+62 812-3456-7890 (Sekretariat)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                <span>info@cetiyaaryavamsa.org</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            &copy; 2026 Cetiya Aryavamsa. Seluruh hak cipta dilindungi undang-undang.
          </p>
          <div className="flex items-center gap-1 text-zinc-400">
            <span>Dikelola dengan cinta kasih & integritas</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </div>
    </footer>
  )
}
