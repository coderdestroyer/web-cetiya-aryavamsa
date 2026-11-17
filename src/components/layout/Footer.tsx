import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Phone, Mail, Heart, ExternalLink } from 'lucide-react'
import { getWebsiteSettingsList } from '@/lib/admin/actions'

interface FooterProps {
  isDonationEnabled?: boolean
}

export async function Footer({ isDonationEnabled }: FooterProps = {}) {
  const settings = await getWebsiteSettingsList()
  const effectiveDonationEnabled =
    typeof isDonationEnabled === 'boolean'
      ? isDonationEnabled
      : String(settings.feature_donation_enabled?.value ?? 'true').toLowerCase() !== 'false'

  const templeName = settings.temple_name?.value || 'Cetiya Aryavamsa'
  const tagline = settings.tagline?.value || 'Wadah Kebajikan & Pembinaan Dhamma'
  const address = settings.address?.value || 'Jl. Aryavamsa No. 8, Cetiya Dhammasala'
  const phoneNumber = settings.phone_number?.value || '+62 821-1999-6098'
  const whatsappNumber = settings.whatsapp_number?.value || '082119996098'
  const email = settings.email?.value || 'info@cetiyaaryavamsa.org'
  const mapsUrl = settings.maps_url?.value || ''
  const operationalHours = settings.operational_hours?.value || 'Senin - Minggu: 08:00 - 20:00 WIB'

  const instagramUrl = settings.instagram_url?.value
  const youtubeUrl = settings.youtube_url?.value
  const facebookUrl = settings.facebook_url?.value
  const tiktokUrl = settings.tiktok_url?.value

  // Format WhatsApp clean link
  const cleanWa = whatsappNumber.replace(/\D/g, '')
  const waUrl = cleanWa
    ? `https://wa.me/${cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : cleanWa}`
    : null

  // Helper to format or extract a safe Google Maps embed URL
  let embedUrl = ''
  if (mapsUrl) {
    if (mapsUrl.includes('/maps/embed')) {
      embedUrl = mapsUrl
    } else {
      embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(address || templeName)}&t=&z=16&ie=UTF8&iwloc=&output=embed`
    }
  } else if (address) {
    embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=16&ie=UTF8&iwloc=&output=embed`
  }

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
                  alt={`Logo ${templeName}`}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl tracking-tight text-cetiya-blue-dark">
                  {templeName.includes(' ') ? (
                    <>
                      {templeName.split(' ')[0]}{' '}
                      <span className="text-aryavamsa-gold-dark">
                        {templeName.split(' ').slice(1).join(' ')}
                      </span>
                    </>
                  ) : (
                    templeName
                  )}
                </h3>
                <p className="text-xs text-buddha-bronze/75 font-medium tracking-wide uppercase">
                  {tagline}
                </p>
              </div>
            </div>

            <p className="text-sm text-foreground/80 max-w-sm leading-relaxed">
              Mewujudkan komunitas umat yang berlandaskan cinta kasih (<em>Metta</em>), belas kasih (<em>Karuna</em>), serta kebijaksanaan (<em>Panna</em>) dalam naungan Tiratana.
            </p>

            <div className="text-sm italic text-aryavamsa-gold-dark font-serif font-semibold">
              &ldquo;Sabbe Satta Bhavantu Sukhitatta &mdash; Semoga semua makhluk berbahagia.&rdquo;
            </div>

            {/* Social Media Links */}
            {(instagramUrl || youtubeUrl || facebookUrl || tiktokUrl) && (
              <div className="pt-2 flex items-center gap-2">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-surface border border-border-subtle text-foreground/75 hover:text-pink-600 hover:border-pink-300 transition-colors shadow-2xs"
                    title="Instagram Resmi"
                    aria-label="Instagram Cetiya"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                )}

                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-surface border border-border-subtle text-foreground/75 hover:text-red-600 hover:border-red-300 transition-colors shadow-2xs"
                    title="Kanal YouTube Resmi"
                    aria-label="YouTube Cetiya"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                )}

                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-surface border border-border-subtle text-foreground/75 hover:text-blue-600 hover:border-blue-300 transition-colors shadow-2xs"
                    title="Halaman Facebook Resmi"
                    aria-label="Facebook Cetiya"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                )}

                {tiktokUrl && (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-surface border border-border-subtle text-foreground/75 hover:text-foreground hover:border-zinc-400 transition-colors shadow-2xs"
                    title="Akun TikTok Resmi"
                    aria-label="TikTok Cetiya"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.89 3.48 2.84 1.48-.02 2.79-1.01 3.12-2.45.15-.55.19-1.12.18-1.69.03-5.26.01-10.53.02-15.79z"/>
                    </svg>
                  </a>
                )}
              </div>
            )}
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
              {effectiveDonationEnabled && (
                <li>
                  <Link href="#program-dana" className="text-foreground/75 hover:text-cetiya-blue transition-colors">
                    Program Dana Paramita
                  </Link>
                </li>
              )}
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
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cetiya-blue transition-colors inline-flex items-center gap-1 group"
                  >
                    <span>{address}</span>
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                ) : (
                  <span>{address}</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cetiya-blue transition-colors"
                  >
                    {phoneNumber} (Sekretariat / WhatsApp)
                  </a>
                ) : (
                  <span>{phoneNumber} (Sekretariat)</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-aryavamsa-gold shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-cetiya-blue transition-colors"
                >
                  {email}
                </a>
              </li>
              {operationalHours && (
                <li className="pt-1 text-[11px] text-foreground/60 leading-tight">
                  <span className="font-semibold text-buddha-bronze block">Waktu Operasional:</span>
                  <span>{operationalHours}</span>
                </li>
              )}
            </ul>

            {/* Google Maps Embed Card */}
            {embedUrl && (
              <div className="pt-2 space-y-2">
                <div className="relative w-full h-36 sm:h-40 rounded-2xl overflow-hidden border border-border-subtle bg-surface shadow-2xs group">
                  <iframe
                    src={embedUrl}
                    title={`Peta Lokasi ${templeName}`}
                    className="w-full h-full border-0 filter grayscale contrast-125 opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    aria-label={`Peta Lokasi ${templeName}`}
                  />
                </div>

                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors group"
                  >
                    <MapPin className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Buka Petunjuk Arah di Google Maps</span>
                    <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-foreground/60">
          <p>
            &copy; 2026 {templeName}. Seluruh hak cipta dilindungi undang-undang.
          </p>
        </div>
      </div>
    </footer>
  )
}
