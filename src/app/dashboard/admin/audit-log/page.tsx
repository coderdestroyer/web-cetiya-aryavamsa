import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminAuditLogsList } from '@/lib/admin/actions'
import { AuditLogsViewer } from '@/components/dashboard/admin/AuditLogsViewer'
import { History, Shield } from 'lucide-react'

export default async function AdminAuditLogPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const logs = await getAdminAuditLogsList(100)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold tracking-wide uppercase border border-zinc-200">
            <History className="w-3.5 h-3.5" />
            Audit Keamanan & Integritas
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Audit Log Aktivitas Sistem
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Rekam jejak setiap perubahan penting (role pengguna, pengaturan rekening, persetujuan keuangan) untuk kebutuhan transparansi dan audit.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-purple-900 flex items-center gap-2 max-w-sm">
          <Shield className="w-4 h-4 text-purple-600 shrink-0" />
          <span>
            Sesuai <strong>PRD Bagian 24</strong>, seluruh tindakan administratif terekam permanen.
          </span>
        </div>
      </div>

      {/* Audit Logs Table */}
      <AuditLogsViewer initialLogs={logs} />
    </div>
  )
}
