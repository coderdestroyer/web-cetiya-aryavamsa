import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getContentEventsList, getActiveCampaignsList } from '@/lib/content/actions'
import { EventsManager } from '@/components/dashboard/content/EventsManager'

export const dynamic = 'force-dynamic'

export default async function ContentKegiatanPage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'MUDA_MUDI' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const [events, activeCampaigns] = await Promise.all([
    getContentEventsList(),
    getActiveCampaignsList(),
  ])

  return <EventsManager initialEvents={events} activeCampaigns={activeCampaigns} />
}
