import { redirect } from 'next/navigation'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import {
  getFinancialTransactionsList,
  getFinancialCategoriesList,
} from '@/lib/finance/actions'
import { ExpenseManager } from '@/components/dashboard/finance/ExpenseManager'

export const dynamic = 'force-dynamic'

export default async function ExpensePage() {
  const authData = await getCurrentUserWithProfile()

  if (
    !authData ||
    (authData.profile.role !== 'BENDAHARA' && authData.profile.role !== 'ADMIN')
  ) {
    redirect('/dashboard')
  }

  const transactions = await getFinancialTransactionsList('PENGELUARAN')
  const categories = await getFinancialCategoriesList('PENGELUARAN')

  return (
    <ExpenseManager
      initialTransactions={transactions}
      categories={categories}
    />
  )
}
