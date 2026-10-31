import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getFinanceOverviewStats } from '@/lib/finance/actions'
import { FinanceOverview } from '@/components/dashboard/finance/FinanceOverview'

export const dynamic = 'force-dynamic'

export default async function FinanceOverviewPage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'BENDAHARA' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const stats = await getFinanceOverviewStats()

  return (
    <FinanceOverview
      stats={stats}
      userRole={authData.profile.role}
      userName={authData.profile.full_name}
    />
  )
}
