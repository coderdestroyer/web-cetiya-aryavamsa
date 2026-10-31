'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, X, Heart, LogIn } from 'lucide-react'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { label: 'Beranda', href: '/' },
    { label: 'Tentang Cetiya', href: '/#tentang' },
    { label: 'Kegiatan', href: '/kegiatan' },
    { label: 'Program Dana', href: '/donasi' },
    { label: 'Berita', href: '/berita' },
    { label: 'Galeri', href: '/galeri' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-surface/90 backdrop-blur-md transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Brand Logo & Title */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-aryavamsa-gold/40 shadow-xs shrink-0 bg-surface">
            <Image
              src="/logo.jpeg"
              alt="Logo Cetiya Aryavamsa"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold tracking-tight text-lg sm:text-xl text-cetiya-blue-dark leading-none">
              Cetiya <span className="text-aryavamsa-gold-dark">Aryavamsa</span>
            </span>
            <span className="text-[10px] text-buddha-bronze/70 font-sans font-medium tracking-widest uppercase mt-1">
              Pusat Kebaktian & Pembinaan Dhamma
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3.5 py-2 text-sm font-medium text-foreground/80 hover:text-cetiya-blue rounded-lg hover:bg-surface-muted transition-colors font-sans"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3 font-sans">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-cetiya-blue hover:text-cetiya-blue-dark rounded-xl hover:bg-surface-muted transition-colors border border-transparent hover:border-border-subtle"
          >
            <LogIn className="w-4 h-4 text-aryavamsa-gold-dark" />
            <span>Masuk</span>
          </Link>
          <Link
            href="/donasi"
            className="inline-flex items-center gap-1.5 px-4.5 py-2 text-sm font-semibold rounded-full bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white shadow-sm shadow-aryavamsa-gold/25 hover:shadow-md transition-all active:scale-98"
          >
            <Heart className="w-4 h-4" />
            <span>Berdana Sekarang</span>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/donasi"
            className="inline-flex sm:hidden items-center gap-1 px-3 py-1.5 rounded-full bg-aryavamsa-gold text-white text-xs font-semibold shadow-xs"
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Dana</span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-foreground/80 hover:text-cetiya-blue hover:bg-surface-muted transition-colors focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold cursor-pointer"
            aria-label="Toggle navigasi mobile"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border-subtle bg-surface px-4 pt-3 pb-6 space-y-3 font-sans animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/80 hover:text-cetiya-blue hover:bg-surface-muted transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-border-subtle flex flex-col gap-2.5">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border-subtle text-sm font-medium text-foreground hover:bg-surface-muted transition-colors"
            >
              <LogIn className="w-4 h-4 text-aryavamsa-gold-dark" />
              <span>Masuk ke Akun</span>
            </Link>
            <Link
              href="/donasi"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-sm font-semibold shadow-sm transition-all"
            >
              <Heart className="w-4 h-4" />
              <span>Salurkan Dana Paramita</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
