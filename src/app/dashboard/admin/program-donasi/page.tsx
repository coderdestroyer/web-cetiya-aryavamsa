import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminCampaignsList } from '@/lib/admin/actions'
import { CampaignsManager } from '@/components/dashboard/admin/CampaignsManager'

export default async function AdminProgramDonasiPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const campaigns = await getAdminCampaignsList()

  return <CampaignsManager initialCampaigns={campaigns} />
}
