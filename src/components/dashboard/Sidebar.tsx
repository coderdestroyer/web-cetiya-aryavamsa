'use client'

import { useState } from 'react'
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
  ShieldAlert,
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

export function Sidebar({ user, profile }: SidebarProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const role = profile.role

  // Navigation Items by Domain
  const userNav = [
    { label: 'Ringkasan', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Donasi Saya', href: '/dashboard/donasi', icon: HeartHandshake },
  ]

  const mudaMudiNav = [
    { label: 'Kelola Kegiatan', href: '/dashboard/konten/kegiatan', icon: CalendarDays },
    { label: 'Kelola Berita', href: '/dashboard/konten/berita', icon: Newspaper },
    { label: 'Kelola Galeri', href: '/dashboard/konten/galeri', icon: ImageIcon },
  ]

  const bendaharaNav = [
    { label: 'Verifikasi Donasi', href: '/dashboard/keuangan/verifikasi', icon: CheckCircle2 },
    { label: 'Pencatatan Pemasukan', href: '/dashboard/keuangan/pemasukan', icon: Receipt },
    { label: 'Pencatatan Pengeluaran', href: '/dashboard/keuangan/pengeluaran', icon: Receipt },
    { label: 'Laporan Keuangan', href: '/dashboard/keuangan/laporan', icon: FileSpreadsheet },
  ]

  const adminNav = [
    { label: 'Kelola Pengguna', href: '/dashboard/admin/pengguna', icon: Users },
    { label: 'Program Donasi', href: '/dashboard/admin/program-donasi', icon: HeartHandshake },
    { label: 'Metode Pembayaran', href: '/dashboard/admin/metode-pembayaran', icon: CreditCard },
    { label: 'Pengaturan Website', href: '/dashboard/admin/pengaturan', icon: Settings },
    { label: 'Audit Log', href: '/dashboard/admin/audit-log', icon: History },
  ]

  const getRoleBadge = (r: UserRole) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
      case 'BENDAHARA':
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
      case 'MUDA_MUDI':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20'
      default:
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
    }
  }

  const renderNavSection = (title: string, items: typeof userNav) => (
    <div className="space-y-1">
      <div className="px-3 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
        {title}
      </div>
      {items.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              isActive
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </div>
  )

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 bg-background border-r border-zinc-200 dark:border-zinc-800">
      <div className="space-y-6">
        {/* Brand header */}
        <Link href="/" className="flex items-center gap-3 px-2 py-1 group">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-amber-500/30 shrink-0">
            <Image
              src="/logo.jpeg"
              alt="Logo Cetiya Aryavamsa"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight text-foreground block">
              Cetiya Aryavamsa
            </span>
            <span className="text-[10px] text-zinc-400 block -mt-0.5">
              Portal Manajemen
            </span>
          </div>
        </Link>

        {/* User Card */}
        <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground truncate max-w-[120px]">
              {profile.full_name}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider ${getRoleBadge(
                role
              )}`}
            >
              {role}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
        </div>

        {/* Navigation Sections based on Role */}
        <nav className="space-y-5">
          {renderNavSection('Umum & Donasi', userNav)}

          {(role === 'MUDA_MUDI' || role === 'ADMIN') &&
            renderNavSection('Konten & Media', mudaMudiNav)}

          {(role === 'BENDAHARA' || role === 'ADMIN') &&
            renderNavSection('Keuangan & Verifikasi', bendaharaNav)}

          {role === 'ADMIN' && renderNavSection('Administrasi Sistem', adminNav)}
        </nav>
      </div>

      {/* Bottom Actions: Logout */}
      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Akun (Logout)</span>
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Top Header Toggle */}
      <div className="lg:hidden sticky top-0 z-40 bg-background border-b border-zinc-200 dark:border-zinc-800 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative w-7 h-7 rounded-full overflow-hidden border border-amber-500/30">
            <Image src="/logo.jpeg" alt="Logo" fill className="object-cover" />
          </div>
          <span className="font-semibold text-sm">Cetiya Aryavamsa</span>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm">
          <div className="w-72 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </aside>
    </>
  )
}
