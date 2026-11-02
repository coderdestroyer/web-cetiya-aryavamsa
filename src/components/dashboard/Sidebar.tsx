'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import type { UserRole } from '@/types/database'
import { logoutAction } from '@/lib/auth/actions'
import {
  LayoutDashboard,
  HeartHandshake,
  CalendarDays,
  Newspaper,
  Image as ImageIcon,
  CheckCircle2,
  Receipt,
  FileSpreadsheet,
  Users,
  Settings,
  History,
  LogOut,
  Menu,
  X,
  CreditCard,
  ChevronDown,
  UserCog,
  ChevronRight,
} from 'lucide-react'

interface SidebarProps {
  user: {
    email?: string
  }
  profile: {
    id: string
    full_name: string
    role: UserRole
    avatar_url: string | null
  }
}

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  id: string
  title: string
  icon: React.ComponentType<{ className?: string }>
  items: NavItem[]
  roles?: UserRole[]
}

export function Sidebar({ user, profile }: SidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const role = profile.role

  // Navigation Groups with Dropdown (Collapsible)
  const navGroups: NavGroup[] = [
    {
      id: 'donasi',
      title: 'Donasi & Layanan Umat',
      icon: HeartHandshake,
      items: [
        { label: 'Riwayat Donasi Saya', href: '/dashboard/donasi', icon: HeartHandshake },
      ],
    },
    {
      id: 'konten',
      title: 'Manajemen Konten',
      icon: CalendarDays,
      roles: ['MUDA_MUDI', 'ADMIN'],
      items: [
        { label: 'Pusat Konten', href: '/dashboard/konten', icon: LayoutDashboard },
        { label: 'Kelola Kegiatan', href: '/dashboard/konten/kegiatan', icon: CalendarDays },
        { label: 'Kelola Berita & Warta', href: '/dashboard/konten/berita', icon: Newspaper },
        { label: 'Kelola Galeri Foto', href: '/dashboard/konten/galeri', icon: ImageIcon },
      ],
    },
    {
      id: 'keuangan',
      title: 'Keuangan & Verifikasi',
      icon: Receipt,
      roles: ['BENDAHARA', 'ADMIN'],
      items: [
        { label: 'Ikhtisar Keuangan', href: '/dashboard/keuangan', icon: LayoutDashboard },
        { label: 'Verifikasi Donasi', href: '/dashboard/keuangan/verifikasi', icon: CheckCircle2 },
        { label: 'Pencatatan Pemasukan', href: '/dashboard/keuangan/pemasukan', icon: Receipt },
        { label: 'Pencatatan Pengeluaran', href: '/dashboard/keuangan/pengeluaran', icon: Receipt },
        { label: 'Laporan Keuangan', href: '/dashboard/keuangan/laporan', icon: FileSpreadsheet },
      ],
    },
    {
      id: 'admin',
      title: 'Administrasi Sistem',
      icon: Settings,
      roles: ['ADMIN'],
      items: [
        { label: 'Kelola Pengguna & Role', href: '/dashboard/admin/pengguna', icon: Users },
        { label: 'Program Donasi', href: '/dashboard/admin/program-donasi', icon: HeartHandshake },
        { label: 'Metode Pembayaran', href: '/dashboard/admin/metode-pembayaran', icon: CreditCard },
        { label: 'Pengaturan Website', href: '/dashboard/admin/pengaturan', icon: Settings },
        { label: 'Audit Log Aktivitas', href: '/dashboard/admin/audit-log', icon: History },
      ],
    },
    {
      id: 'profil',
      title: 'Akun & Profil',
      icon: UserCog,
      items: [
        { label: 'Edit Profil & Keamanan', href: '/dashboard/profil', icon: UserCog },
      ],
    },
  ]

  // Filter groups allowed for current user role
  const allowedGroups = navGroups.filter(
    (group) => !group.roles || group.roles.includes(role)
  )

  // Collect all known navigation hrefs to resolve longest/closest matching route
  const allNavHrefs = useMemo(() => {
    const hrefs = ['/dashboard']
    allowedGroups.forEach((group) => {
      group.items.forEach((item) => {
        hrefs.push(item.href)
      })
    })
    return hrefs
  }, [allowedGroups])

  // Strict route matching helper to prevent unwanted cross-highlighting
  const isItemActive = (href: string) => {
    // Exact match is always active
    if (pathname === href) {
      return true
    }

    // Only allow prefix match if this href is the closest/longest match among all sidebar items
    if (pathname.startsWith(href + '/')) {
      const hasMoreSpecificMatch = allNavHrefs.some(
        (otherHref) =>
          otherHref !== href &&
          otherHref.length > href.length &&
          (pathname === otherHref || pathname.startsWith(otherHref + '/'))
      )
      return !hasMoreSpecificMatch
    }

    return false
  }

  const isGroupActive = (items: NavItem[]) => {
    return items.some((item) => isItemActive(item.href))
  }

  // Manage open/closed state of dropdown groups
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initialState: Record<string, boolean> = {}
    allowedGroups.forEach((group) => {
      initialState[group.id] = isGroupActive(group.items)
    })
    return initialState
  })

  // Automatically keep current active group open when navigating
  useEffect(() => {
    allowedGroups.forEach((group) => {
      if (isGroupActive(group.items)) {
        setOpenGroups((prev) => ({
          ...prev,
          [group.id]: true,
        }))
      }
    })
  }, [pathname])

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }))
  }

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-800 border-purple-200'
      case 'BENDAHARA':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200'
      case 'MUDA_MUDI':
        return 'bg-blue-50 text-cetiya-blue border-blue-200'
      default:
        return 'bg-aryavamsa-gold-pale text-buddha-bronze border-aryavamsa-gold/30'
    }
  }

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 bg-surface border-r border-border-subtle font-sans overflow-y-auto">
      <div className="space-y-4">
        {/* Brand header */}
        <Link href="/" className="flex items-center gap-3 px-2 py-1.5 group">
          <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-aryavamsa-gold/40 shadow-2xs shrink-0 bg-surface">
            <Image
              src="/logo.jpeg"
              alt="Logo Cetiya Aryavamsa"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div>
            <span className="font-serif font-bold text-base tracking-tight text-cetiya-blue-dark block leading-tight">
              Cetiya <span className="text-aryavamsa-gold-dark">Aryavamsa</span>
            </span>
            <span className="text-[10px] text-buddha-bronze/70 tracking-wider uppercase font-semibold block mt-0.5">
              Portal Manajemen
            </span>
          </div>
        </Link>

        {/* User Card */}
        <Link
          href="/dashboard/profil"
          onClick={() => setMobileOpen(false)}
          className={`group block p-3.5 rounded-2xl border transition-all ${
            pathname === '/dashboard/profil'
              ? 'bg-aryavamsa-gold-pale/40 border-aryavamsa-gold/50 shadow-xs'
              : 'bg-surface-muted/60 border-border-subtle hover:bg-surface-muted hover:border-aryavamsa-gold/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-cetiya-blue-dark truncate group-hover:text-cetiya-blue transition-colors">
              {profile.full_name}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider shrink-0 ${getRoleBadge(
                role
              )}`}
            >
              {role}
            </span>
          </div>
          <p className="text-[11px] text-foreground/65 truncate">{user.email}</p>
          <div className="mt-2 pt-2 border-t border-border-subtle/60 flex items-center justify-between text-[10px] font-semibold text-aryavamsa-gold-dark group-hover:text-cetiya-blue transition-colors">
            <span>Profil & Pengaturan Akun</span>
            <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* Primary Standalone Overview Link */}
        <div className="pt-1">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              pathname === '/dashboard'
                ? 'bg-cetiya-blue text-white shadow-xs'
                : 'text-buddha-bronze hover:bg-surface-muted/70 hover:text-cetiya-blue'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                pathname === '/dashboard'
                  ? 'bg-white/15 border-white/25 text-aryavamsa-gold-light'
                  : 'bg-surface border-border-subtle text-aryavamsa-gold-dark'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
            </div>
            <span>Ringkasan Dashboard</span>
          </Link>
        </div>

        {/* Dropdown Groups Navigation Menu */}
        <nav className="space-y-2 pt-1 border-t border-border-subtle/70">
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-buddha-bronze/50">
            Menu Manajemen
          </div>

          {allowedGroups.map((group) => {
            const GroupIcon = group.icon
            const isOpen = !!openGroups[group.id]
            const hasActiveChild = isGroupActive(group.items)

            return (
              <div key={group.id} className="space-y-1">
                {/* Group Accordion Header / Button */}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer hover:bg-surface-muted/70 ${
                    hasActiveChild
                      ? 'text-cetiya-blue-dark font-bold'
                      : 'text-foreground/80 hover:text-cetiya-blue'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                        hasActiveChild
                          ? 'bg-aryavamsa-gold-pale border-aryavamsa-gold/40 text-aryavamsa-gold-dark'
                          : 'bg-surface border-border-subtle text-zinc-500'
                      }`}
                    >
                      <GroupIcon className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{group.title}</span>
                    {hasActiveChild && (
                      <span className="w-1.5 h-1.5 rounded-full bg-aryavamsa-gold shrink-0" />
                    )}
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-aryavamsa-gold-dark' : ''
                    }`}
                  />
                </button>

                {/* Collapsible Dropdown Submenu */}
                {isOpen && (
                  <div className="ml-4 pl-3 border-l-2 border-border-subtle space-y-1 pt-1 pb-1 animate-in fade-in slide-in-from-top-1 duration-150">
                    {group.items.map((item) => {
                      const ItemIcon = item.icon
                      const isActive = isItemActive(item.href)

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                            isActive
                              ? 'bg-cetiya-blue text-white shadow-xs font-semibold'
                              : 'text-foreground/75 hover:text-cetiya-blue hover:bg-surface-muted/70'
                          }`}
                        >
                          <ItemIcon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-aryavamsa-gold-light' : 'text-zinc-400'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </div>

      {/* Bottom Actions: Logout */}
      <div className="pt-4 border-t border-border-subtle">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-700 hover:text-rose-800 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer shadow-2xs"
          >
            <LogOut className="w-4 h-4 text-rose-600" />
            <span>Keluar Akun (Logout)</span>
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Top Header Toggle */}
      <div className="lg:hidden sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border-subtle px-4 py-3 flex items-center justify-between font-sans">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-aryavamsa-gold/40 shrink-0">
            <Image src="/logo.jpeg" alt="Logo" fill className="object-cover" />
          </div>
          <span className="font-serif font-bold text-base text-cetiya-blue-dark">
            Cetiya <span className="text-aryavamsa-gold-dark">Aryavamsa</span>
          </span>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl border border-border-subtle text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
          aria-label={mobileOpen ? 'Tutup navigasi' : 'Buka navigasi'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 h-full shadow-2xl animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-68 h-screen sticky top-0 shrink-0 shadow-xs">
        {sidebarContent}
      </aside>
    </>
  )
}
