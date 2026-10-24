import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminUsersList } from '@/lib/admin/actions'
import { UsersTable } from '@/components/dashboard/admin/UsersTable'
import { Users, ShieldCheck } from 'lucide-react'

export default async function AdminPenggunaPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const users = await getAdminUsersList()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold tracking-wide uppercase border border-purple-200">
            <Users className="w-3.5 h-3.5" />
            Administrasi Pengguna
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Manajemen Pengguna & Role
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola hak akses pengguna, angkat pengurus (Muda-mudi, Bendahara, Admin), dan pantau daftar umat terdaftar.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-aryavamsa-gold/30 text-xs text-buddha-bronze flex items-center gap-2.5 max-w-sm">
          <ShieldCheck className="w-5 h-5 text-aryavamsa-gold shrink-0" />
          <span>
            Setiap perubahan role dicatat secara otomatis dalam <strong>Audit Log</strong> sistem.
          </span>
        </div>
      </div>

      {/* Users Table */}
      <UsersTable initialUsers={users} currentAdminId={authData.user.id} />
    </div>
  )
}
