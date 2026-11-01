import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getMyDonationsList } from '@/lib/user-donations/actions'
import { UserDonationsManager } from '@/components/dashboard/donations/UserDonationsManager'

export const dynamic = 'force-dynamic'

export default async function UserDonationsPage() {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    redirect('/login?redirect=/dashboard/donasi')
  }

  const { donations, stats } = await getMyDonationsList()

  return (
    <UserDonationsManager
      initialDonations={donations}
      stats={stats}
    />
  )
}
