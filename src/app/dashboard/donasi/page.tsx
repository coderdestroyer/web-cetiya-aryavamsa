import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getMyDonationsList } from '@/lib/user-donations/actions'
import { isDonationFeatureEnabled } from '@/lib/public/actions'
import { UserDonationsManager } from '@/components/dashboard/donations/UserDonationsManager'

export const dynamic = 'force-dynamic'

export default async function UserDonationsPage() {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    redirect('/login?redirect=/dashboard/donasi')
  }

  const [{ donations, stats }, isEnabled] = await Promise.all([
    getMyDonationsList(),
    isDonationFeatureEnabled(),
  ])

  return (
    <UserDonationsManager
      initialDonations={donations}
      stats={stats}
      isDonationEnabled={isEnabled}
    />
  )
}
