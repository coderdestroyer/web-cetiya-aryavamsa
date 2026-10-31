import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import {
  getFinancialReportData,
  getFinancialCategoriesList,
} from '@/lib/finance/actions'
import { FinancialReportViewer } from '@/components/dashboard/finance/FinancialReportViewer'

export const dynamic = 'force-dynamic'

export default async function FinancialReportPage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'BENDAHARA' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const report = await getFinancialReportData()
  const categories = await getFinancialCategoriesList()

  return (
    <FinancialReportViewer
      initialReport={report}
      categories={categories}
    />
  )
}
