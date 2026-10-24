'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, X, Heart, LogIn } from 'lucide-react'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Kegiatan', href: '#kegiatan' },
    { label: 'Program Dana', href: '#program-dana' },
    { label: 'Galeri', href: '#galeri' },
    { label: 'Tentang Cetiya', href: '#tentang' },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-background/85 backdrop-blur-md transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo & Title */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-amber-500/30 shadow-sm shrink-0">
            <Image
              src="/logo.jpeg"
              alt="Logo Cetiya Aryavamsa"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold tracking-tight text-base sm:text-lg text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              Cetiya Aryavamsa
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium tracking-wider uppercase -mt-0.5">
              Pusat Kebaktian & Dhamma
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3.5 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-foreground dark:hover:text-white rounded-lg hover:bg-zinc-100/70 dark:hover:bg-zinc-800/60 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:text-foreground rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <LogIn className="w-4 h-4 text-zinc-500" />
            <span>Masuk</span>
          </Link>
          <Link
            href="#program-dana"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-full bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white shadow-sm shadow-amber-600/20 hover:shadow-md transition-all"
          >
            <Heart className="w-4 h-4 fill-white/20" />
            <span>Berdana</span>
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex sm:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-b border-zinc-200 dark:border-zinc-800 bg-background px-4 pt-2 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-base font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded-xl"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk ke Akun</span>
            </Link>
            <Link
              href="#program-dana"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-white bg-amber-600 rounded-xl shadow-sm"
            >
              <Heart className="w-4 h-4" />
              <span>Berdana Sekarang</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
