import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

export default function DashboardLoading() {
  return (
    <div className="min-h-[calc(100dvh-5rem)] sm:min-h-[calc(100dvh-6rem)] lg:min-h-[calc(100dvh-8rem)] w-full flex flex-col items-center justify-center p-6 text-center my-auto">
      <div className="flex flex-col items-center text-center space-y-3.5 animate-in fade-in duration-200">
        <CetiyaSpinner size="lg" variant="brand" />
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-cetiya-blue-dark font-serif">
            Memuat Dashboard...
          </p>
          <p className="text-xs text-foreground/60 font-sans">
            Menyiapkan data & informasi terkini
          </p>
        </div>
      </div>
    </div>
  )
}

