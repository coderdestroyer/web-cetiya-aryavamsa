'use client'

import { useState } from 'react'
import Image from 'next/image'
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  QrCode,
  ZoomIn,
  Maximize2,
} from 'lucide-react'
import type { PublicPaymentMethodItem } from '@/lib/public/actions'
import { QrCodeModal } from '@/components/donation/QrCodeModal'

interface PublicPaymentMethodsListProps {
  paymentMethods: PublicPaymentMethodItem[]
}

export function PublicPaymentMethodsList({ paymentMethods }: PublicPaymentMethodsListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [activeQrMethod, setActiveQrMethod] = useState<PublicPaymentMethodItem | null>(null)

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text.replace(/\D/g, ''))
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2500)
  }

  return (
    <div className="mt-16 p-6 sm:p-8 rounded-3xl bg-surface border-2 border-aryavamsa-gold/30 shadow-md space-y-6">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-emerald-600" />
        <h3 className="font-serif text-xl font-bold text-cetiya-blue-dark">
          Daftar Rekening & Kanal Pembayaran Resmi
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {paymentMethods.map((pm) => (
          <div
            key={pm.id}
            className="p-5 rounded-2xl bg-surface-muted border border-border-subtle flex flex-col justify-between space-y-4 shadow-2xs hover:border-aryavamsa-gold/40 transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-buddha-bronze uppercase tracking-wider">
                  {pm.bank_name}
                </span>
                {pm.qr_image_url && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-aryavamsa-gold-pale text-buddha-bronze text-[10px] font-bold border border-aryavamsa-gold/30">
                    <QrCode className="w-3 h-3 text-aryavamsa-gold-dark" />
                    QRIS
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-lg sm:text-xl font-bold text-cetiya-blue-dark tracking-tight">
                  {pm.account_number}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(pm.id, pm.account_number)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface border border-border-subtle text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors cursor-pointer shrink-0"
                >
                  {copiedId === pm.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 text-[11px]">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                      <span className="text-[11px]">Salin</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs text-foreground/75">
                Atas Nama: <strong className="text-foreground">{pm.account_holder}</strong>
              </div>

              {/* QRIS Thumbnail with Zoom Click */}
              {pm.qr_image_url && (
                <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveQrMethod(pm)}
                      className="relative w-14 h-14 rounded-xl overflow-hidden border border-border-subtle hover:border-aryavamsa-gold bg-white p-1 shrink-0 group cursor-pointer shadow-2xs transition-all"
                      title="Klik untuk memperbesar QR Code"
                    >
                      <Image
                        src={pm.qr_image_url}
                        alt={`QRIS ${pm.bank_name}`}
                        fill
                        className="object-contain group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </button>
                    <div className="text-left">
                      <span className="block text-xs font-semibold text-cetiya-blue-dark">
                        Pindai Barcode QRIS
                      </span>
                      <span className="block text-[11px] text-foreground/60">
                        Bisa scan via e-wallet / m-banking
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveQrMethod(pm)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-surface border border-border-subtle hover:bg-surface-muted text-xs font-semibold text-aryavamsa-gold-dark hover:text-buddha-bronze transition-colors cursor-pointer shrink-0"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Perbesar QR</span>
                  </button>
                </div>
              )}

              {pm.instructions && (
                <p className="text-xs text-foreground/65 leading-relaxed pt-1">
                  {pm.instructions}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-foreground/70 flex items-center gap-2 pt-2 border-t border-border-subtle">
        <CheckCircle2 className="w-4 h-4 text-aryavamsa-gold-dark shrink-0" />
        <span>
          Setiap donasi diverifikasi oleh Bendahara Cetiya Aryavamsa dan tercatat secara transparan pada Buku Kas Umum.
        </span>
      </div>

      {/* QR Code Modal Popup */}
      {activeQrMethod && activeQrMethod.qr_image_url && (
        <QrCodeModal
          isOpen={Boolean(activeQrMethod)}
          onClose={() => setActiveQrMethod(null)}
          bankName={activeQrMethod.bank_name}
          accountNumber={activeQrMethod.account_number}
          accountHolder={activeQrMethod.account_holder}
          qrImageUrl={activeQrMethod.qr_image_url}
          instructions={activeQrMethod.instructions}
        />
      )}
    </div>
  )
}
