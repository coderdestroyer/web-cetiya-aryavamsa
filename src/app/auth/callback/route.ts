import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if 'next' is in the search params, use it as the redirect URL
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // 1. Ensure user profile exists in public.profiles (especially for Google OAuth first-time login)
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id, is_active')
          .eq('id', user.id)
          .maybeSingle()

        if (!existingProfile) {
          // Resolve name and avatar from OAuth provider metadata
          const fullName =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email?.split('@')[0] ||
            'Umat Cetiya'
          const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture || null

          await supabase.from('profiles').insert({
            id: user.id,
            full_name: fullName,
            role: 'USER', // Always defaults to USER as per PRD
            avatar_url: avatarUrl,
            phone_number: null,
            is_active: true,
          })
        } else if (existingProfile.is_active === false) {
          // SECURITY RULE: Account is deactivated by Admin
          // Immediately terminate the newly established session and reject access
          await supabase.auth.signOut()
          return NextResponse.redirect(`${origin}/login?error=account_deactivated`)
        }
      }

      // 2. Successful auth code exchange (for email recovery or OAuth)
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'

      if (isLocalEnv) {
        // In local development, origin is usually localhost:3000
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // Return the user to an error page or login with an error message
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
