'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, X, Heart, LogIn, User, LayoutDashboard, LogOut, ChevronDown, UserCog } from 'lucide-react'
import { logoutAction } from '@/lib/auth/actions'
import { createClient as createBrowserClient } from '@/lib/supabase/client'

interface NavbarUser {
  id: string
  fullName: string
  email: string
  avatarUrl?: string | null
}

interface NavbarProps {
  isDonationEnabled?: boolean
}

export function Navbar({ isDonationEnabled = true }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<NavbarUser | null>(null)

  const navLinks = [
    { label: 'Beranda', href: '/' },
    { label: 'Tentang Cetiya', href: '/#tentang' },
    { label: 'Kegiatan', href: '/kegiatan' },
    ...(isDonationEnabled ? [{ label: 'Program Dana', href: '/donasi' }] : []),
    { label: 'Berita', href: '/berita' },
    { label: 'Galeri', href: '/galeri' },
  ]

  // Listen to Supabase auth state in real-time
  useEffect(() => {
    let isMounted = true
    const supabase = createBrowserClient()

    async function loadUser() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user && isMounted) {
          const authUser = session.user
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', authUser.id)
            .maybeSingle()

          if (isMounted) {
            setCurrentUser({
              id: authUser.id,
              email: authUser.email || '',
              fullName: profile?.full_name || (authUser.user_metadata?.full_name as string) || 'Umat Cetiya',
              avatarUrl: profile?.avatar_url || (authUser.user_metadata?.avatar_url as string) || null,
            })
          }
        } else if (isMounted) {
          setCurrentUser(null)
        }
      } catch (err) {
        console.error('Navbar auth error:', err)
      }
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && isMounted) {
        const authUser = session.user
        setCurrentUser((prev) => ({
          id: authUser.id,
          email: authUser.email || '',
          fullName: prev?.fullName || (authUser.user_metadata?.full_name as string) || 'Umat Cetiya',
          avatarUrl: prev?.avatarUrl || (authUser.user_metadata?.avatar_url as string) || null,
        }))
      } else if (isMounted) {
        setCurrentUser(null)
      }
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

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

        {/* Desktop Action Buttons */}
        <div className="hidden sm:flex items-center gap-3 font-sans">
          {isDonationEnabled && (
            <Link
              href="/donasi"
              className="inline-flex items-center gap-1.5 px-4.5 py-2 text-sm font-semibold rounded-full bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white shadow-sm shadow-aryavamsa-gold/25 hover:shadow-md transition-all active:scale-98"
            >
              <Heart className="w-4 h-4" />
              <span>Berdana Sekarang</span>
            </Link>
          )}

          {currentUser ? (
            /* Logged in: Profile with hover dropdown (Dashboard & Logout) */
            <div className="relative group">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark rounded-full bg-surface-muted/60 hover:bg-surface-muted border border-border-subtle transition-all shadow-2xs"
                title="Buka Dashboard Akun Saya"
              >
                <div className="w-6 h-6 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze flex items-center justify-center shrink-0 border border-aryavamsa-gold/30">
                  <User className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                </div>
                <span className="max-w-[130px] truncate">{currentUser.fullName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-foreground/50 group-hover:text-foreground transition-transform duration-200 group-hover:rotate-180" />
              </Link>

              {/* Hover Dropdown Menu */}
              <div className="absolute right-0 top-full pt-2 w-52 invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-50">
                <div className="rounded-2xl border border-border-subtle bg-surface shadow-xl p-1.5 space-y-1 backdrop-blur-md">
                  <div className="px-3 py-2 border-b border-border-subtle/70 text-xs">
                    <p className="font-semibold text-cetiya-blue-dark truncate">{currentUser.fullName}</p>
                    <p className="text-[11px] text-foreground/60 truncate">{currentUser.email}</p>
                  </div>

                  <Link
                    href="/dashboard"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground/80 hover:text-cetiya-blue hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 text-aryavamsa-gold-dark" />
                    <span>Dashboard</span>
                  </Link>

                  <Link
                    href="/dashboard/profil"
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground/80 hover:text-cetiya-blue hover:bg-surface-muted transition-colors cursor-pointer"
                  >
                    <UserCog className="w-4 h-4 text-aryavamsa-gold-dark" />
                    <span>Profil & Akun</span>
                  </Link>

                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:text-rose-800 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>Logout</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            /* Belum login: Tampilkan tombol Masuk */
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-cetiya-blue hover:text-cetiya-blue-dark rounded-xl hover:bg-surface-muted transition-colors border border-transparent hover:border-border-subtle"
            >
              <LogIn className="w-4 h-4 text-aryavamsa-gold-dark" />
              <span>Masuk</span>
            </Link>
          )}
        </div>

        {/* Mobile Header Right Icons */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <Link
              href="/dashboard"
              className="w-8 h-8 rounded-full bg-aryavamsa-gold-pale flex items-center justify-center border border-aryavamsa-gold/30 text-aryavamsa-gold-dark shadow-2xs"
              title={`Dashboard (${currentUser.fullName})`}
              aria-label="Buka Dashboard"
            >
              <User className="w-4 h-4" />
            </Link>
          )}

          {isDonationEnabled && (
            <Link
              href="/donasi"
              className="inline-flex sm:hidden items-center gap-1 px-3 py-1.5 rounded-full bg-aryavamsa-gold text-white text-xs font-semibold shadow-xs"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Dana</span>
            </Link>
          )}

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
            {isDonationEnabled && (
              <Link
                href="/donasi"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-aryavamsa-gold hover:bg-aryavamsa-gold-dark text-white text-sm font-semibold shadow-sm transition-all"
              >
                <Heart className="w-4 h-4" />
                <span>Salurkan Dana Paramita</span>
              </Link>
            )}

            {currentUser ? (
              /* User logged in (Mobile view) */
              <div className="space-y-2">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-between p-3 rounded-2xl bg-surface-muted/70 border border-border-subtle text-sm font-medium text-foreground hover:bg-surface-muted transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze flex items-center justify-center shrink-0 border border-aryavamsa-gold/30">
                      <User className="w-4 h-4 text-aryavamsa-gold-dark" />
                    </div>
                    <div className="text-left min-w-0">
                      <span className="block font-semibold text-xs text-cetiya-blue-dark truncate max-w-[180px]">
                        {currentUser.fullName}
                      </span>
                      <span className="block text-[11px] text-foreground/60 truncate max-w-[180px]">
                        {currentUser.email}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-aryavamsa-gold-dark font-semibold shrink-0">Dashboard &rarr;</span>
                </Link>

                <Link
                  href="/dashboard/profil"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface text-xs font-semibold text-foreground/80 hover:text-cetiya-blue hover:bg-surface-muted transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <UserCog className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                    <span>Profil & Pengaturan Akun</span>
                  </div>
                  <span className="text-[10px] text-foreground/50">&rarr;</span>
                </Link>

                <form action={logoutAction} onSubmit={() => setMobileMenuOpen(false)}>
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-600" />
                    <span>Keluar Akun (Logout)</span>
                  </button>
                </form>
              </div>
            ) : (
              /* User not logged in (Mobile view) */
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border-subtle text-sm font-medium text-foreground hover:bg-surface-muted transition-colors"
              >
                <LogIn className="w-4 h-4 text-aryavamsa-gold-dark" />
                <span>Masuk ke Akun</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
