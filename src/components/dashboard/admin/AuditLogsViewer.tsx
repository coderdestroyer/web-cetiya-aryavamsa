'use client'

import { useState } from 'react'
import type { Database } from '@/types/database'
import { History, Search, Shield, Eye, X, Clock } from 'lucide-react'

type AuditLogRow = Database['public']['Tables']['audit_logs']['Row']

interface AuditLogsViewerProps {
  initialLogs: AuditLogRow[]
}

export function AuditLogsViewer({ initialLogs }: AuditLogsViewerProps) {
  const [logs] = useState<AuditLogRow[]>(initialLogs)
  const [search, setSearch] = useState('')
  const [selectedLog, setSelectedLog] = useState<AuditLogRow | null>(null)

  const filteredLogs = logs.filter((log) => {
    const q = search.toLowerCase()
    return (
      log.action.toLowerCase().includes(q) ||
      log.resource_type.toLowerCase().includes(q) ||
      (log.resource_id && log.resource_id.toLowerCase().includes(q))
    )
  })

  const getActionBadge = (action: string) => {
    if (action.includes('ROLE')) {
      return 'bg-purple-50 text-purple-700 border-purple-200'
    }
    if (action.includes('VERIFY') || action.includes('APPROVED')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
    if (action.includes('REJECT') || action.includes('DELETE')) {
      return 'bg-rose-50 text-rose-700 border-rose-200'
    }
    if (action.includes('CAMPAIGN') || action.includes('PAYMENT')) {
      return 'bg-amber-50 text-amber-800 border-amber-200'
    }
    return 'bg-zinc-100 text-zinc-700 border-zinc-200'
  }

  return (
    <div className="space-y-5 font-sans">
      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 bg-surface p-4 rounded-2xl border border-border-subtle shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari aksi atau resource..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border-subtle bg-surface-muted/50 text-xs text-foreground placeholder:text-zinc-400 focus:outline-none focus:border-aryavamsa-gold"
          />
        </div>

        <span className="text-xs text-zinc-500 whitespace-nowrap hidden sm:block">
          Menampilkan {filteredLogs.length} entri audit terakhir
        </span>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-muted border-b border-border-subtle text-foreground/70 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-5">Waktu (WIB)</th>
                <th className="py-3.5 px-4">Tindakan / Aksi</th>
                <th className="py-3.5 px-4">Resource Target</th>
                <th className="py-3.5 px-4">ID Pelaku</th>
                <th className="py-3.5 px-5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-400">
                    Belum ada riwayat aktivitas yang tercatat dalam audit log.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-muted/40 transition-colors">
                    {/* Timestamp */}
                    <td className="py-4 px-5 text-zinc-600 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>
                          {new Date(log.created_at).toLocaleString('id-ID', {
                            dateStyle: 'short',
                            timeStyle: 'medium',
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Action Badge */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wider font-mono ${getActionBadge(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    {/* Resource */}
                    <td className="py-4 px-4 font-mono text-xs text-foreground/80">
                      {log.resource_type}
                      {log.resource_id && (
                        <span className="text-[10px] text-zinc-400 block truncate max-w-[120px]">
                          #{log.resource_id.substring(0, 8)}...
                        </span>
                      )}
                    </td>

                    {/* Actor */}
                    <td className="py-4 px-4 font-mono text-[11px] text-zinc-500">
                      {log.actor_id ? log.actor_id.substring(0, 8) + '...' : 'SYSTEM'}
                    </td>

                    {/* Detail Action */}
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-surface-muted hover:bg-surface border border-border-subtle text-cetiya-blue transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Inspect */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface max-w-lg w-full rounded-3xl border border-border-subtle shadow-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                  Detail Audit Log Entry
                </h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-foreground cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-surface-muted border border-border-subtle">
                <div>
                  <span className="text-[10px] text-zinc-400 block">Aksi Sistem:</span>
                  <span className="font-bold font-mono text-foreground">{selectedLog.action}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 block">Waktu Tercatat:</span>
                  <span className="font-medium text-foreground">
                    {new Date(selectedLog.created_at).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">
                  Metadata JSON Payload:
                </span>
                <pre className="p-3.5 rounded-xl bg-zinc-900 text-zinc-200 font-mono text-[11px] overflow-x-auto max-h-56 leading-relaxed">
                  {JSON.stringify(selectedLog.metadata || {}, null, 2)}
                </pre>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-surface border border-border-subtle hover:bg-surface-muted text-foreground text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
