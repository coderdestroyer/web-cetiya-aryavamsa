import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { ProfileManager } from '@/components/dashboard/profile/ProfileManager'

export const dynamic = 'force-dynamic'

export default async function ProfilePage() {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    redirect('/login')
  }

  const { user, profile } = authData

  // Determine if the user signed up / logged in via Google OAuth
  const provider = user.app_metadata?.provider || user.app_metadata?.providers?.[0] || 'email'
  const isGoogleUser = provider === 'google'

  return (
    <ProfileManager
      user={{
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        isGoogleUser,
      }}
      profile={profile}
    />
  )
}
