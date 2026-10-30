import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminPaymentMethodsList } from '@/lib/admin/actions'
import { PaymentMethodsManager } from '@/components/dashboard/admin/PaymentMethodsManager'

export default async function AdminMetodePembayaranPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const methods = await getAdminPaymentMethodsList()

  return <PaymentMethodsManager initialMethods={methods} />
}
