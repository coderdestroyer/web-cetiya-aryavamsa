import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import {
  getFinancialTransactionsList,
  getFinancialCategoriesList,
} from '@/lib/finance/actions'
import { IncomeManager } from '@/components/dashboard/finance/IncomeManager'

export const dynamic = 'force-dynamic'

export default async function IncomePage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'BENDAHARA' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const transactions = await getFinancialTransactionsList('PEMASUKAN')
  const categories = await getFinancialCategoriesList('PEMASUKAN')

  return (
    <IncomeManager
      initialTransactions={transactions}
      categories={categories}
    />
  )
}
