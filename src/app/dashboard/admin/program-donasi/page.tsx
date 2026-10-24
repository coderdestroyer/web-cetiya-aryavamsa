import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminCampaignsList } from '@/lib/admin/actions'
import { CampaignsManager } from '@/components/dashboard/admin/CampaignsManager'
import { HeartHandshake } from 'lucide-react'

export default async function AdminProgramDonasiPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const campaigns = await getAdminCampaignsList()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold tracking-wide uppercase border border-amber-200">
            <HeartHandshake className="w-3.5 h-3.5" />
            Dana Paramita Cetiya
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
            Program Donasi Cetiya
          </h1>
          <p className="text-xs sm:text-sm text-foreground/75 font-sans">
            Kelola tujuan penyaluran dana umat, tetapkan target nominal sukarela, dan atur visibilitas program.
          </p>
        </div>
      </div>

      {/* Campaigns Manager */}
      <CampaignsManager initialCampaigns={campaigns} />
    </div>
  )
}
