'use client'

import { Toaster as SonnerToaster } from 'sonner'
export { toast } from 'sonner'

export function AppToaster() {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      duration={3500}
      offset="20px"
      toastOptions={{
        style: {
          fontFamily: 'inherit',
        },
        classNames: {
          toast:
            'rounded-2xl border shadow-lg text-xs sm:text-sm font-medium py-3 px-4 flex items-center gap-3 backdrop-blur-md',
          title: 'font-semibold text-xs sm:text-sm tracking-tight',
          description: 'text-[11px] sm:text-xs opacity-90 leading-relaxed mt-0.5',
          success:
            '!bg-emerald-50 !text-emerald-900 !border-emerald-300 shadow-emerald-600/10',
          warning:
            '!bg-amber-50 !text-amber-900 !border-amber-300 shadow-amber-600/10',
          error:
            '!bg-rose-50 !text-rose-900 !border-rose-300 shadow-rose-600/10',
          info:
            '!bg-sky-50 !text-sky-900 !border-sky-300 shadow-sky-600/10',
          loading:
            '!bg-surface !text-foreground !border-border-subtle shadow-md',
          actionButton:
            '!bg-cetiya-blue !text-white !font-semibold !rounded-xl !text-xs !px-3 !py-1.5 hover:!bg-cetiya-blue-light !transition-colors',
          cancelButton:
            '!bg-surface-muted !text-foreground !rounded-xl !text-xs !px-3 !py-1.5 hover:!bg-surface-muted/80 !transition-colors',
        },
      }}
    />
  )
}
