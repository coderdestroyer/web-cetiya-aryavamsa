import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminAuditLogsList } from '@/lib/admin/actions'
import { AuditLogsViewer } from '@/components/dashboard/admin/AuditLogsViewer'
import { History, ShieldCheck } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminAuditLogPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  // Mengambil audit logs aktif dalam masa retensi 1 bulan (auto-prune dijalankan di dalam action)
  const logs = await getAdminAuditLogsList(1000)

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold tracking-wide uppercase border border-border-subtle">
            <History className="w-3.5 h-3.5 text-zinc-500" />
            Audit Keamanan & Integritas
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Audit Log Aktivitas Sistem
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Rekam jejak setiap perubahan penting (role pengguna, pengaturan rekening, persetujuan keuangan, konfigurasi) untuk kebutuhan transparansi dan audit.
          </p>
        </div>
      </div>

      {/* Audit Logs Viewer Component */}
      <AuditLogsViewer initialLogs={logs} />
    </div>
  )
}
