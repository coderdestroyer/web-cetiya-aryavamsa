'use client'

import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  children: ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl'
  showCloseButton?: boolean
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  children,
  maxWidth = 'md',
  showCloseButton = true,
}: ModalProps) {
  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Prevent background body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  }[maxWidth]

  const hasHeader = Boolean(title || icon)

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${maxWidthClasses} bg-surface rounded-2xl sm:rounded-3xl border border-border-subtle shadow-2xl p-5 sm:p-6 animate-in zoom-in-95 duration-150 my-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* If modal has title/icon: render formal top header bar */}
        {hasHeader ? (
          <>
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-border-subtle gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {icon && <div className="shrink-0">{icon}</div>}
                <div className="min-w-0">
                  {title && (
                    <h3 className="font-serif text-base sm:text-lg font-bold text-foreground truncate">
                      {title}
                    </h3>
                  )}
                  {description && (
                    <p className="text-[11px] sm:text-xs text-foreground/60 truncate">
                      {description}
                    </p>
                  )}
                </div>
              </div>

              {showCloseButton && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer shrink-0"
                  aria-label="Tutup jendela modal"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Modal Body with top padding */}
            <div className="pt-3 sm:pt-4">{children}</div>
          </>
        ) : (
          <>
            {/* If no formal header: place close button cleanly in the top-right corner */}
            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-1.5 rounded-lg text-zinc-400 hover:text-foreground hover:bg-surface-muted transition-colors cursor-pointer z-10"
                aria-label="Tutup jendela modal"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Modal Body */}
            <div>{children}</div>
          </>
        )}
      </div>
    </div>
  )
}
