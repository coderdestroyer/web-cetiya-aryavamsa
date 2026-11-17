import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Heart, ArrowLeft, MessageCircle, Calendar, Sparkles } from 'lucide-react'

interface DonationClosedNoticeProps {
  whatsappNumber?: string
}

export function DonationClosedNotice({ whatsappNumber = '082119996098' }: DonationClosedNoticeProps) {
  const cleanPhone = whatsappNumber.replace(/\D/g, '')
  const formattedPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone
  const waLink = `https://wa.me/${formattedPhone}?text=${encodeURIComponent('Namo Buddhaya, saya ingin menanyakan perihal informasi dukungan dana kebajikan untuk Cetiya Aryavamsa.')}`

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg w-full text-center space-y-6">
          {/* Icon Glow Frame */}
          <div className="relative inline-flex items-center justify-center">
            <div className="w-20 h-20 rounded-3xl bg-aryavamsa-gold-pale/80 text-aryavamsa-gold-dark flex items-center justify-center border-2 border-aryavamsa-gold/40 shadow-md">
              <Heart className="w-10 h-10 text-aryavamsa-gold-dark" />
            </div>
            <div className="absolute -inset-2 bg-aryavamsa-gold/15 rounded-3xl blur-xl -z-10 pointer-events-none" />
          </div>

          {/* Heading */}
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-xs font-semibold tracking-wide uppercase border border-aryavamsa-gold/30">
              <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
              <span>Pemberitahuan Penyaluran Dana</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Penyaluran Dana Paramita Online Ditutup Sementara
            </h1>
            <p className="text-sm text-foreground/75 leading-relaxed max-w-md mx-auto">
              Saat ini sistem penerimaan donasi transfer online sedang ditutup sementara oleh pengurus Cetiya Aryavamsa. Anumodana atas niat luhur kebajikan Anda.
            </p>
          </div>

          {/* Info Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs text-left space-y-3">
            <div className="text-xs text-foreground/80 leading-relaxed">
              Bagi umat yang ingin berpartisipasi dalam persembahan dana kebajikan langsung di Dhammasala atau memerlukan informasi donasi lainnya, silakan menghubungi narahubung Sekretariat Cetiya Aryavamsa.
            </div>
            <div className="pt-2 border-t border-border-subtle flex items-center justify-between text-xs">
              <span className="text-foreground/60">Layanan Sekretariat:</span>
              <strong className="text-cetiya-blue-dark">08:00 - 20:00 WIB</strong>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-98"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi Pengurus via WhatsApp</span>
            </a>

            <Link
              href="/#kegiatan"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-surface hover:bg-surface-muted text-foreground border border-border-subtle text-xs font-semibold transition-all active:scale-98"
            >
              <Calendar className="w-4 h-4 text-aryavamsa-gold-dark" />
              <span>Lihat Jadwal Puja Bakti</span>
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Halaman Beranda</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
