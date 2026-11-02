'use client'

import { type ReactNode } from 'react'
import { Modal } from './Modal'
import { AlertCircle, AlertTriangle, Check, Trash2 } from 'lucide-react'
import { CetiyaSpinner } from './CetiyaSpinner'

export type ConfirmVariant = 'danger' | 'warning' | 'info' | 'success'

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void>
  title: string
  message: ReactNode
  confirmText?: string
  cancelText?: string
  variant?: ConfirmVariant
  isLoading?: boolean
  icon?: ReactNode
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'danger',
  isLoading = false,
  icon,
}: ConfirmModalProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBox: 'bg-rose-100 text-rose-600',
          confirmBtn:
            'bg-rose-600 hover:bg-rose-700 text-white focus:ring-rose-500/30',
          defaultIcon: <Trash2 className="w-5 h-5 sm:w-6 sm:h-6" />,
          titleColor: 'text-rose-950',
        }
      case 'warning':
        return {
          iconBox: 'bg-amber-100 text-amber-700',
          confirmBtn:
            'bg-amber-600 hover:bg-amber-700 text-white focus:ring-amber-500/30',
          defaultIcon: <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />,
          titleColor: 'text-amber-950',
        }
      case 'success':
        return {
          iconBox: 'bg-emerald-100 text-emerald-700',
          confirmBtn:
            'bg-emerald-700 hover:bg-emerald-800 text-white focus:ring-emerald-500/30',
          defaultIcon: <Check className="w-5 h-5 sm:w-6 sm:h-6" />,
          titleColor: 'text-emerald-950',
        }
      case 'info':
      default:
        return {
          iconBox: 'bg-blue-100 text-cetiya-blue',
          confirmBtn:
            'bg-cetiya-blue hover:bg-cetiya-blue-light text-white focus:ring-blue-500/30',
          defaultIcon: <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />,
          titleColor: 'text-cetiya-blue-dark',
        }
    }
  }

  const styles = getVariantStyles()

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isLoading && onClose()}
      maxWidth="sm"
      showCloseButton={!isLoading}
    >
      <div className="text-center space-y-3 sm:space-y-4 pt-1 sm:pt-2">
        {/* Icon */}
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full mx-auto flex items-center justify-center ${styles.iconBox}`}
        >
          {icon || styles.defaultIcon}
        </div>

        {/* Title & Message */}
        <div>
          <h3 className={`font-serif text-base sm:text-lg font-bold ${styles.titleColor}`}>
            {title}
          </h3>
          <div className="text-xs sm:text-sm text-foreground/75 mt-1.5 leading-relaxed">
            {message}
          </div>
        </div>

        {/* Buttons (responsive: stacked on mobile, row on tablet/desktop) */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-center gap-2 sm:gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="w-full sm:w-1/2 py-2.5 rounded-xl border border-border-subtle text-xs font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer disabled:opacity-50"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`w-full sm:w-1/2 py-2.5 rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${styles.confirmBtn}`}
          >
            {isLoading && <CetiyaSpinner size="xs" variant="white" />}
            <span>{confirmText}</span>
          </button>
        </div>
      </div>
    </Modal>
  )
}
