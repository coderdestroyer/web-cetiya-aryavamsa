import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-xs p-4">
      <div className="flex flex-col items-center text-center space-y-4 animate-in fade-in duration-200">
        <CetiyaSpinner size="xl" variant="brand" />
        <div className="space-y-1">
          <p className="font-serif text-lg sm:text-xl font-bold text-cetiya-blue-dark">
            Memuat Halaman...
          </p>
          <p className="text-xs text-foreground/60 font-sans">
            Cetiya Aryavamsa &bull; Portal Rumah Ibadah & Kebajikan
          </p>
        </div>
      </div>
    </div>
  )
}

