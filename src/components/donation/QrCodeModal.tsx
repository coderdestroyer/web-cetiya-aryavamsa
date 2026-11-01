'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Modal } from '@/components/ui/Modal'
import {
  QrCode,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react'

export interface QrCodeModalProps {
  isOpen: boolean
  onClose: () => void
  bankName: string
  accountNumber: string
  accountHolder: string
  qrImageUrl: string
  instructions?: string | null
}

export function QrCodeModal({
  isOpen,
  onClose,
  bankName,
  accountNumber,
  accountHolder,
  qrImageUrl,
  instructions,
}: QrCodeModalProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(accountNumber.replace(/\D/g, ''))
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="2xl"
      icon={
        <div className="w-8 h-8 rounded-xl bg-aryavamsa-gold-pale text-aryavamsa-gold-dark flex items-center justify-center shrink-0 border border-aryavamsa-gold/30">
          <QrCode className="w-4 h-4" />
        </div>
      }
      title={
        <span className="text-sm sm:text-base font-bold text-cetiya-blue-dark">
          {bankName}
        </span>
      }
      description="Pindai barcode QRIS resmi menggunakan m-Banking atau E-Wallet"
    >
      <div className="font-sans">
        {/* Responsive 2-column layout to prevent vertical elongation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-start">
          
          {/* Left Column: QR Code & Account Information */}
          <div className="space-y-3 flex flex-col items-center">
            {/* QR Code Container */}
            <div className="p-3 bg-white rounded-2xl border-2 border-dashed border-aryavamsa-gold/40 shadow-inner flex items-center justify-center">
              <div className="relative w-48 h-48 sm:w-52 sm:h-52">
                <Image
                  src={qrImageUrl}
                  alt={`QR Code ${bankName}`}
                  fill
                  className="object-contain"
                  priority
                  sizes="(max-width: 640px) 192px, 208px"
                />
              </div>
            </div>

            {/* Account Info Card */}
            <div className="w-full p-3 rounded-xl bg-surface-muted border border-border-subtle text-left space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-semibold text-foreground/60 tracking-wider block">
                    Penerima:
                  </span>
                  <strong className="text-xs font-bold text-cetiya-blue-dark truncate block">
                    {accountHolder}
                  </strong>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold shrink-0">
                  QRIS Resmi
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border-subtle">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-semibold text-foreground/60 tracking-wider block">
                    No. Rekening / NMID:
                  </span>
                  <span className="font-mono text-xs font-semibold text-foreground truncate block">
                    {accountNumber}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-border-subtle text-xs font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 text-[10px] font-semibold">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                      <span className="text-[10px] font-semibold">Salin</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Full Image Link */}
            {qrImageUrl && (
              <a
                href={qrImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
                <span>Buka Gambar Penuh</span>
              </a>
            )}
          </div>

          {/* Right Column: Instructions, PRD Compliance Note & Action */}
          <div className="space-y-3 flex flex-col justify-between h-full">
            {/* PRD Step by Step Instructions */}
            <div className="p-3.5 rounded-2xl bg-aryavamsa-gold-pale/35 border border-aryavamsa-gold/30 text-left text-xs space-y-2">
              <strong className="text-[11px] font-bold text-buddha-bronze uppercase tracking-wider block">
                Panduan Pembayaran Donasi via QRIS:
              </strong>
              <ol className="list-decimal list-inside space-y-1.5 text-foreground/80 text-[11px] leading-relaxed">
                <li>Buka aplikasi <strong>m-Banking</strong> (BCA, Mandiri, BRI, BNI) atau <strong>E-Wallet</strong> (GoPay, OVO, ShopeePay, DANA).</li>
                <li>Pilih menu <strong>Scan QR / QRIS</strong>, lalu arahkan kamera ke barcode di samping.</li>
                <li>Masukkan nominal donasi dan periksa nama penerima (<span className="font-semibold">{accountHolder}</span>).</li>
                <li>Simpan tangkapan layar (screenshot) bukti transfer untuk dilampirkan pada formulir donasi.</li>
              </ol>
              {instructions && (
                <p className="text-[10px] text-foreground/70 pt-1.5 border-t border-aryavamsa-gold/20 italic">
                  Petunjuk: {instructions}
                </p>
              )}
            </div>

            {/* PRD Section 20 Compliance Notice */}
            <div className="p-2.5 rounded-xl bg-surface-muted/60 border border-border-subtle text-[10px] text-foreground/65 leading-relaxed">
              * Sesuai ketentuan, konfirmasi transaksi donasi dilakukan melalui <strong>verifikasi manual</strong> oleh Bendahara Cetiya Aryavamsa demi menjaga akuntabilitas pembukuan kas.
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl bg-cetiya-blue hover:bg-cetiya-blue-light text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
