import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import {
  getContentGalleriesList,
  getContentEventsList,
} from '@/lib/content/actions'
import { GalleriesManager } from '@/components/dashboard/content/GalleriesManager'

export const dynamic = 'force-dynamic'

export default async function ContentGaleriPage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'MUDA_MUDI' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const [galleries, events] = await Promise.all([
    getContentGalleriesList(),
    getContentEventsList(),
  ])

  return (
    <GalleriesManager
      initialGalleries={galleries}
      eventsList={events}
    />
  )
}
