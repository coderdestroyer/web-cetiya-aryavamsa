import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import { getAdminUsersList } from '@/lib/admin/actions'
import { UsersTable } from '@/components/dashboard/admin/UsersTable'

export default async function AdminPenggunaPage() {
  const authData = await getCurrentUserWithProfile()

  if (!authData || authData.profile.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const users = await getAdminUsersList()

  return <UsersTable initialUsers={users} currentAdminId={authData.user.id} />
}
