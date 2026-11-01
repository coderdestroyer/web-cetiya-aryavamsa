'use client'

import { useState } from 'react'
import { QrCode, ZoomIn } from 'lucide-react'
import { QrCodeModal } from '@/components/donation/QrCodeModal'

interface DonationDetailPaymentQrProps {
  bankName: string
  accountNumber: string
  accountHolder: string
  qrImageUrl: string
}

export function DonationDetailPaymentQr({
  bankName,
  accountNumber,
  accountHolder,
  qrImageUrl,
}: DonationDetailPaymentQrProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <div className="pt-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-foreground/75">
          <QrCode className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
          <span>Metode QRIS Resmi</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-muted hover:bg-border-subtle border border-border-subtle text-xs font-semibold text-cetiya-blue transition-colors cursor-pointer shadow-2xs"
        >
          <ZoomIn className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
          <span>Perbesar QR Code</span>
        </button>
      </div>

      <QrCodeModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        bankName={bankName}
        accountNumber={accountNumber}
        accountHolder={accountHolder}
        qrImageUrl={qrImageUrl}
      />
    </>
  )
}
