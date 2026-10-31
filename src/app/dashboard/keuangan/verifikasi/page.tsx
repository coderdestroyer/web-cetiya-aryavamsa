import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getDonationsVerificationList } from '@/lib/finance/actions'
import { DonationsVerificationManager } from '@/components/dashboard/finance/DonationsVerificationManager'

export const dynamic = 'force-dynamic'

interface PageProps {
  searchParams: Promise<{ search?: string; status?: string }>
}

export default async function VerificationPage({ searchParams }: PageProps) {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'BENDAHARA' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const resolvedParams = await searchParams
  const donations = await getDonationsVerificationList(
    (resolvedParams.status as any) || 'ALL',
    resolvedParams.search || ''
  )

  return (
    <DonationsVerificationManager
      initialDonations={donations}
      initialSearch={resolvedParams.search || ''}
    />
  )
}
