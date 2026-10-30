import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getWebsiteSettingsList } from '@/lib/admin/actions'
import { SettingsManager } from '@/components/dashboard/admin/SettingsManager'
import { ShieldCheck, Database } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminPengaturanPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const initialSettings = await getWebsiteSettingsList()

  return (
    <div className="space-y-8 font-sans">
      {/* Dynamic Website Settings Manager */}
      <SettingsManager initialSettings={initialSettings} />

    </div>
  )
}
