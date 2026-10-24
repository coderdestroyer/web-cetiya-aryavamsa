import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminPaymentMethodsList } from '@/lib/admin/actions'
import { PaymentMethodsManager } from '@/components/dashboard/admin/PaymentMethodsManager'
import { CreditCard } from 'lucide-react'

export default async function AdminMetodePembayaranPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const methods = await getAdminPaymentMethodsList()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold tracking-wide uppercase border border-blue-200">
            <CreditCard className="w-3.5 h-3.5" />
            Rekening Resmi Cetiya
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Metode Pembayaran & Rekening
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola nomor rekening bank resmi dan kode QRIS Cetiya untuk penerimaan dana kebajikan umat.
          </p>
        </div>
      </div>

      {/* Payment Methods Manager */}
      <PaymentMethodsManager initialMethods={methods} />
    </div>
  )
}
