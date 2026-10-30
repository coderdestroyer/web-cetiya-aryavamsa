import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getContentPostsList } from '@/lib/content/actions'
import { PostsManager } from '@/components/dashboard/content/PostsManager'

export const dynamic = 'force-dynamic'

export default async function ContentBeritaPage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'MUDA_MUDI' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const posts = await getContentPostsList()

  return <PostsManager initialPosts={posts} />
}
