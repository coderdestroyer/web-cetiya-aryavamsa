'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import type {
  DonationStatus,
  FinancialType,
  UserRole,
} from '@/types/database'

// ==============================================================================
// TYPE DEFINITIONS FOR FINANCE & VERIFICATION
// ==============================================================================

export interface EnrichedDonationRow {
  id: string
  reference_number: string
  user_id: string | null
  campaign_id: string | null
  payment_method_id: string | null
  donor_name: string
  donor_email: string | null
  donor_phone: string | null
  amount: number
  proof_file_path: string
  proof_display_url?: string | null
  user_note: string | null
  status: DonationStatus
  submitted_at: string
  verified_at: string | null
  verified_by: string | null
  created_at: string
  updated_at: string
  campaign?: {
    id: string
    title: string
    target_amount: number | null
  } | null
  payment_method?: {
    id: string
    bank_name: string
    account_number: string
    account_holder: string
  } | null
  verifier?: {
    id: string
    full_name: string
    role: UserRole
  } | null
  verifications?: Array<{
    id: string
    previous_status: DonationStatus
    new_status: DonationStatus
    verified_by: string
    notes: string | null
    created_at: string
    verifier?: {
      id: string
      full_name: string
      role: UserRole
    } | null
  }>
}

export interface EnrichedFinancialTransactionRow {
  id: string
  transaction_number: string
  type: FinancialType
  category_id: string | null
  amount: number
  transaction_date: string
  description: string
  proof_file_path: string | null
  proof_display_url?: string | null
  donation_id: string | null
  created_by: string
  created_at: string
  updated_at: string
  category?: {
    id: string
    name: string
    type: FinancialType
  } | null
  creator?: {
    id: string
    full_name: string
    role: UserRole
  } | null
  donation?: {
    id: string
    reference_number: string
    donor_name: string
  } | null
}

export interface FinancialCategoryRow {
  id: string
  name: string
  type: FinancialType
  description: string | null
  created_at: string
  transactions_count?: number
}

export interface FinanceOverviewStats {
  totalIncome: number
  totalExpense: number
  currentBalance: number
  pendingCount: number
  verifiedCount: number
  rejectedCount: number
  monthlyDonationSum: number
  yearlyDonationSum: number
  totalDonationSum: number
  recentTransactions: EnrichedFinancialTransactionRow[]
  recentPendingDonations: EnrichedDonationRow[]
}

export interface FinancialReportSummary {
  periodLabel: string
  totalIncome: number
  totalExpense: number
  netBalance: number
  transactions: EnrichedFinancialTransactionRow[]
  categoryBreakdown: Array<{
    categoryId: string | null
    categoryName: string
    type: FinancialType
    total: number
    count: number
  }>
}

// ==============================================================================
// 1. AUTHORIZATION GUARD (BENDAHARA & ADMIN ONLY)
// ==============================================================================
export async function requireFinanceManager() {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    throw new Error('Sesi autentikasi tidak ditemukan. Silakan login kembali.')
  }

  const { user, profile } = authData
  if (profile.role !== 'BENDAHARA' && profile.role !== 'ADMIN') {
    throw new Error('Akses ditolak: Hanya Bendahara atau Admin yang memiliki otorisasi modul keuangan.')
  }

  return { user, profile }
}

// Helper to resolve signed storage URL for private proofs
async function resolveProofUrl(supabase: any, path: string | null): Promise<string | null> {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path
  }

  try {
    const { data, error } = await supabase.storage
      .from('donation-proofs')
      .createSignedUrl(path, 3600) // 1-hour signed URL

    if (!error && data?.signedUrl) {
      return data.signedUrl
    }

    // Fallback: Check if it's in content-media
    const { data: mediaData } = supabase.storage
      .from('content-media')
      .getPublicUrl(path)
    return mediaData?.publicUrl || null
  } catch (err) {
    console.warn('Failed to resolve proof url:', err)
    return null
  }
}

// ==============================================================================
// 2. OVERVIEW STATS (DASHBOARD KEANGAN)
// ==============================================================================
export async function getFinanceOverviewStats(): Promise<FinanceOverviewStats> {
  await requireFinanceManager()
  const supabase = await createClient()

  // 1. All financial transactions for summary calculations
  const { data: transactions, error: txError } = await (supabase as any)
    .from('financial_transactions')
    .select(`
      id,
      transaction_number,
      type,
      category_id,
      amount,
      transaction_date,
      description,
      proof_file_path,
      donation_id,
      created_by,
      created_at,
      updated_at,
      category:financial_categories(id, name, type),
      creator:profiles!financial_transactions_created_by_fkey(id, full_name, role)
    `)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (txError) {
    console.error('Error fetching financial transactions:', txError.message)
  }

  const allTx = transactions || []

  let totalIncome = 0
  let totalExpense = 0

  allTx.forEach((tx: any) => {
    const num = Number(tx.amount) || 0
    if (tx.type === 'PEMASUKAN') {
      totalIncome += num
    } else if (tx.type === 'PENGELUARAN') {
      totalExpense += num
    }
  })

  const currentBalance = totalIncome - totalExpense

  // 2. Donations statistics
  const { data: donations, error: donError } = await (supabase as any)
    .from('donations')
    .select(`
      id,
      reference_number,
      amount,
      status,
      submitted_at,
      verified_at,
      donor_name,
      proof_file_path,
      campaign:donation_campaigns(id, title),
      payment_method:payment_methods(id, bank_name, account_number)
    `)
    .order('submitted_at', { ascending: false })

  if (donError) {
    console.error('Error fetching donations:', donError.message)
  }

  const allDonations = donations || []

  let pendingCount = 0
  let verifiedCount = 0
  let rejectedCount = 0
  let monthlyDonationSum = 0
  let yearlyDonationSum = 0
  let totalDonationSum = 0

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  allDonations.forEach((d: any) => {
    const amt = Number(d.amount) || 0
    if (d.status === 'PENDING_VERIFICATION') {
      pendingCount++
    } else if (d.status === 'VERIFIED') {
      verifiedCount++
      totalDonationSum += amt

      const dDate = new Date(d.verified_at || d.submitted_at)
      if (dDate.getFullYear() === currentYear) {
        yearlyDonationSum += amt
        if (dDate.getMonth() === currentMonth) {
          monthlyDonationSum += amt
        }
      }
    } else if (d.status === 'REJECTED') {
      rejectedCount++
    }
  })

  // Format top 5 recent transactions
  const recentTransactions: EnrichedFinancialTransactionRow[] = (allTx.slice(0, 5) as any[]).map((tx) => ({
    ...tx,
    amount: Number(tx.amount) || 0,
    proof_display_url: null,
  }))

  // Format top 5 pending donations
  const pendingSlice = allDonations.filter((d: any) => d.status === 'PENDING_VERIFICATION').slice(0, 5)
  const recentPendingDonations: EnrichedDonationRow[] = await Promise.all(
    pendingSlice.map(async (d: any) => ({
      ...d,
      amount: Number(d.amount) || 0,
      proof_display_url: await resolveProofUrl(supabase, d.proof_file_path),
    }))
  )

  return {
    totalIncome,
    totalExpense,
    currentBalance,
    pendingCount,
    verifiedCount,
    rejectedCount,
    monthlyDonationSum,
    yearlyDonationSum,
    totalDonationSum,
    recentTransactions,
    recentPendingDonations,
  }
}

// ==============================================================================
// 3. ANTREAN VERIFIKASI DONASI
// ==============================================================================
export async function getDonationsVerificationList(
  statusFilter?: 'ALL' | DonationStatus,
  search?: string
): Promise<EnrichedDonationRow[]> {
  await requireFinanceManager()
  const supabase = await createClient()

  let query = (supabase as any)
    .from('donations')
    .select(`
      id,
      reference_number,
      user_id,
      campaign_id,
      payment_method_id,
      donor_name,
      donor_email,
      donor_phone,
      amount,
      proof_file_path,
      user_note,
      status,
      submitted_at,
      verified_at,
      verified_by,
      created_at,
      updated_at,
      campaign:donation_campaigns(id, title, target_amount),
      payment_method:payment_methods(id, bank_name, account_number, account_holder),
      verifier:profiles!donations_verified_by_fkey(id, full_name, role),
      verifications:donation_verifications(
        id,
        previous_status,
        new_status,
        verified_by,
        notes,
        created_at,
        verifier:profiles!donation_verifications_verified_by_fkey(id, full_name, role)
      )
    `)
    .order('submitted_at', { ascending: false })

  if (statusFilter && statusFilter !== 'ALL') {
    query = query.eq('status', statusFilter)
  }

  if (search && search.trim()) {
    const q = search.trim()
    query = query.or(`reference_number.ilike.%${q}%,donor_name.ilike.%${q}%,donor_phone.ilike.%${q}%`)
  }

  const { data: rows, error } = await query

  if (error) {
    throw new Error('Gagal mengambil daftar antrean donasi: ' + error.message)
  }

  // Resolve signed proofs
  const enrichedList: EnrichedDonationRow[] = await Promise.all(
    (rows || []).map(async (row: any) => {
      const proofUrl = await resolveProofUrl(supabase, row.proof_file_path)
      return {
        ...row,
        amount: Number(row.amount) || 0,
        proof_display_url: proofUrl,
      }
    })
  )

  return enrichedList
}

export async function getDonationDetailById(id: string): Promise<EnrichedDonationRow | null> {
  await requireFinanceManager()
  const supabase = await createClient()

  const { data: row, error } = await (supabase as any)
    .from('donations')
    .select(`
      id,
      reference_number,
      user_id,
      campaign_id,
      payment_method_id,
      donor_name,
      donor_email,
      donor_phone,
      amount,
      proof_file_path,
      user_note,
      status,
      submitted_at,
      verified_at,
      verified_by,
      created_at,
      updated_at,
      campaign:donation_campaigns(id, title, target_amount),
      payment_method:payment_methods(id, bank_name, account_number, account_holder),
      verifier:profiles!donations_verified_by_fkey(id, full_name, role),
      verifications:donation_verifications(
        id,
        previous_status,
        new_status,
        verified_by,
        notes,
        created_at,
        verifier:profiles!donation_verifications_verified_by_fkey(id, full_name, role)
      )
    `)
    .eq('id', id)
    .maybeSingle()

  if (error || !row) {
    return null
  }

  const proofUrl = await resolveProofUrl(supabase, row.proof_file_path)

  return {
    ...row,
    amount: Number(row.amount) || 0,
    proof_display_url: proofUrl,
  }
}

// ==============================================================================
// 4. ATOMIC VERIFICATION ACTION (VERIFIKASI / TOLAK)
// ==============================================================================
export async function verifyDonationAction(
  donationId: string,
  newStatus: 'VERIFIED' | 'REJECTED',
  notes?: string
) {
  const { user, profile } = await requireFinanceManager()
  const supabase = await createClient()

  const cleanNotes = notes?.trim() || null

  if (newStatus === 'REJECTED' && !cleanNotes) {
    return {
      success: false,
      message: 'Penolakan donasi wajib menyertakan alasan yang jelas bagi umat.',
    }
  }

  // 1. Attempt Stored Procedure verify_donation (Ensures atomic lock and double verification prevention)
  try {
    const { data: rpcRes, error: rpcError } = await (supabase as any).rpc('verify_donation', {
      p_donation_id: donationId,
      p_new_status: newStatus,
      p_notes: cleanNotes,
      p_verifier_id: user.id,
    })

    if (!rpcError && rpcRes?.success) {
      revalidatePath('/dashboard/keuangan')
      revalidatePath('/dashboard/keuangan/verifikasi')
      revalidatePath('/dashboard/keuangan/pemasukan')
      revalidatePath('/dashboard/keuangan/laporan')
      revalidatePath('/dashboard/donasi')
      revalidatePath('/dashboard')
      return {
        success: true,
        message:
          newStatus === 'VERIFIED'
            ? 'Donasi berhasil diverifikasi dan dicatat ke dalam buku kas pemasukan.'
            : 'Pengajuan donasi telah ditolak sesuai catatan alasan.',
      }
    }

    if (rpcError && rpcError.message.includes('sudah diproses')) {
      return {
        success: false,
        message: 'Transaksi ini telah diproses oleh bendahara lain.',
      }
    }
  } catch (e: any) {
    console.warn('RPC verify_donation not available, executing fallback transaction:', e?.message)
  }

  // 2. Fallback Transactional Logic (if RPC isn't enabled)
  const { data: currentDonation, error: fetchErr } = await supabase
    .from('donations')
    .select('id, reference_number, donor_name, amount, status, campaign_id')
    .eq('id', donationId)
    .single()

  if (fetchErr || !currentDonation) {
    return { success: false, message: 'Data donasi tidak ditemukan.' }
  }

  if (currentDonation.status !== 'PENDING_VERIFICATION') {
    return {
      success: false,
      message: `Donasi sudah diverifikasi sebelumnya dengan status: ${currentDonation.status}.`,
    }
  }

  const previousStatus = currentDonation.status
  const donationAmount = Number(currentDonation.amount) || 0

  // 2a. Update donation status
  const { error: updateDonationErr } = await supabase
    .from('donations')
    .update({
      status: newStatus,
      verified_at: new Date().toISOString(),
      verified_by: user.id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', donationId)

  if (updateDonationErr) {
    return { success: false, message: 'Gagal memperbarui status donasi: ' + updateDonationErr.message }
  }

  // 2b. Record to donation_verifications
  await supabase.from('donation_verifications').insert({
    donation_id: donationId,
    previous_status: previousStatus,
    new_status: newStatus,
    verified_by: user.id,
    notes: cleanNotes,
  })

  // 2c. If VERIFIED, update campaign & create financial entry
  if (newStatus === 'VERIFIED') {
    if (currentDonation.campaign_id) {
      const { data: campaignData } = await supabase
        .from('donation_campaigns')
        .select('current_amount')
        .eq('id', currentDonation.campaign_id)
        .single()

      if (campaignData) {
        await supabase
          .from('donation_campaigns')
          .update({
            current_amount: (Number(campaignData.current_amount) || 0) + donationAmount,
            updated_at: new Date().toISOString(),
          })
          .eq('id', currentDonation.campaign_id)
      }
    }

    // Find default income category for donation
    let categoryId: string | null = null
    const { data: cat } = await supabase
      .from('financial_categories')
      .select('id')
      .eq('type', 'PEMASUKAN')
      .ilike('name', '%donasi%')
      .limit(1)
      .maybeSingle()

    categoryId = cat?.id || null

    if (!categoryId) {
      // Auto-create default category if missing
      const { data: newCat } = await supabase
        .from('financial_categories')
        .insert({
          name: 'Donasi & Dana Kebajikan Umat',
          type: 'PEMASUKAN',
          description: 'Pemasukan dari donasi terverifikasi',
        })
        .select('id')
        .single()
      categoryId = newCat?.id || null
    }

    const txNumber = `TX-IN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${donationId.slice(0, 6).toUpperCase()}`

    await supabase.from('financial_transactions').insert({
      transaction_number: txNumber,
      type: 'PEMASUKAN',
      category_id: categoryId,
      amount: donationAmount,
      transaction_date: new Date().toISOString().slice(0, 10),
      description: `Pemasukan donasi ${currentDonation.reference_number} (${currentDonation.donor_name})`,
      donation_id: donationId,
      created_by: user.id,
    })
  }

  // 2d. Record to audit_logs
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: newStatus === 'VERIFIED' ? 'VERIFY_DONATION_VERIFIED' : 'VERIFY_DONATION_REJECTED',
    resource_type: 'donations',
    resource_id: donationId,
    metadata: {
      reference_number: currentDonation.reference_number,
      donor_name: currentDonation.donor_name,
      amount: donationAmount,
      status: newStatus,
      notes: cleanNotes,
      verifier_role: profile.role,
    },
  })

  revalidatePath('/dashboard/keuangan')
  revalidatePath('/dashboard/keuangan/verifikasi')
  revalidatePath('/dashboard/keuangan/pemasukan')
  revalidatePath('/dashboard/keuangan/laporan')
  revalidatePath('/dashboard/donasi')
  revalidatePath('/dashboard')
  return {
    success: true,
    message:
      newStatus === 'VERIFIED'
        ? 'Donasi berhasil diverifikasi dan dicatat ke dalam buku kas pemasukan.'
        : 'Pengajuan donasi telah ditolak sesuai catatan alasan.',
  }
}

// ==============================================================================
// 5. PEMASUKAN & PENGELUARAN TRANSACTIONS
// ==============================================================================
export async function getFinancialTransactionsList(
  type?: FinancialType,
  categoryId?: string,
  search?: string
): Promise<EnrichedFinancialTransactionRow[]> {
  await requireFinanceManager()
  const supabase = await createClient()

  let query = (supabase as any)
    .from('financial_transactions')
    .select(`
      id,
      transaction_number,
      type,
      category_id,
      amount,
      transaction_date,
      description,
      proof_file_path,
      donation_id,
      created_by,
      created_at,
      updated_at,
      category:financial_categories(id, name, type),
      creator:profiles!financial_transactions_created_by_fkey(id, full_name, role),
      donation:donations(id, reference_number, donor_name)
    `)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (type) {
    query = query.eq('type', type)
  }

  if (categoryId && categoryId !== 'ALL') {
    query = query.eq('category_id', categoryId)
  }

  if (search && search.trim()) {
    const q = search.trim()
    query = query.or(`transaction_number.ilike.%${q}%,description.ilike.%${q}%`)
  }

  const { data: rows, error } = await query

  if (error) {
    throw new Error('Gagal mengambil daftar transaksi keuangan: ' + error.message)
  }

  // Resolve proof display urls
  const enrichedList: EnrichedFinancialTransactionRow[] = await Promise.all(
    (rows || []).map(async (row: any) => {
      const proofUrl = await resolveProofUrl(supabase, row.proof_file_path)
      return {
        ...row,
        amount: Number(row.amount) || 0,
        proof_display_url: proofUrl,
      }
    })
  )

  return enrichedList
}

// Save Manual Income (e.g. Kotak Amal, Dana Sukarela Tunai)
export async function saveManualIncomeAction(formData: FormData) {
  const { user } = await requireFinanceManager()
  const supabase = await createClient()

  const amountStr = formData.get('amount') as string
  const categoryId = (formData.get('category_id') as string) || null
  const transactionDate = (formData.get('transaction_date') as string) || new Date().toISOString().slice(0, 10)
  const description = (formData.get('description') as string)?.trim()
  const proofFile = formData.get('proof_file') as File | null

  const amount = Number(amountStr)
  if (!amount || isNaN(amount) || amount <= 0) {
    return { success: false, message: 'Nominal pemasukan harus berupa angka lebih besar dari 0.' }
  }

  if (!description) {
    return { success: false, message: 'Keterangan atau deskripsi pemasukan wajib diisi.' }
  }

  let proofPath: string | null = null

  if (proofFile && proofFile.size > 0) {
    try {
      if (proofFile.size > 8 * 1024 * 1024) {
        return { success: false, message: 'Ukuran file bukti maksimal 8MB.' }
      }
      const fileExt = proofFile.name.split('.').pop() || 'jpg'
      const fileName = `income/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from('donation-proofs')
        .upload(fileName, proofFile, { contentType: proofFile.type, upsert: false })

      if (!uploadErr && uploadData?.path) {
        proofPath = uploadData.path
      }
    } catch (err) {
      console.warn('Storage upload error for income proof:', err)
    }
  }

  const txNumber = `TX-IN-${Date.now().toString().slice(-8)}`

  const { data: created, error } = await supabase
    .from('financial_transactions')
    .insert({
      transaction_number: txNumber,
      type: 'PEMASUKAN',
      category_id: categoryId,
      amount,
      transaction_date: transactionDate,
      description,
      proof_file_path: proofPath,
      created_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { success: false, message: 'Gagal mencatat pemasukan: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'CREATE_FINANCIAL_INCOME',
    resource_type: 'financial_transactions',
    resource_id: created.id,
    metadata: {
      transaction_number: txNumber,
      amount,
      category_id: categoryId,
      description,
      transaction_date: transactionDate,
    },
  })

  revalidatePath('/dashboard/keuangan')
  revalidatePath('/dashboard/keuangan/pemasukan')
  revalidatePath('/dashboard/keuangan/laporan')
  return { success: true, message: `Pemasukan ${txNumber} berhasil dicatat.`, transaction: created }
}

// Save Expense (Pencatatan Pengeluaran Kas Cetiya)
export async function saveExpenseAction(formData: FormData) {
  const { user } = await requireFinanceManager()
  const supabase = await createClient()

  const amountStr = formData.get('amount') as string
  const categoryId = (formData.get('category_id') as string) || null
  const transactionDate = (formData.get('transaction_date') as string) || new Date().toISOString().slice(0, 10)
  const description = (formData.get('description') as string)?.trim()
  const proofFile = formData.get('proof_file') as File | null

  const amount = Number(amountStr)
  if (!amount || isNaN(amount) || amount <= 0) {
    return { success: false, message: 'Nominal pengeluaran harus berupa angka lebih besar dari 0.' }
  }

  if (!description) {
    return { success: false, message: 'Deskripsi rincian pengeluaran wajib diisi.' }
  }

  let proofPath: string | null = null

  if (proofFile && proofFile.size > 0) {
    try {
      if (proofFile.size > 8 * 1024 * 1024) {
        return { success: false, message: 'Ukuran nota/bukti pengeluaran maksimal 8MB.' }
      }
      const fileExt = proofFile.name.split('.').pop() || 'jpg'
      const fileName = `expenses/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from('donation-proofs')
        .upload(fileName, proofFile, { contentType: proofFile.type, upsert: false })

      if (!uploadErr && uploadData?.path) {
        proofPath = uploadData.path
      }
    } catch (err) {
      console.warn('Storage upload error for expense proof:', err)
    }
  }

  const txNumber = `TX-OUT-${Date.now().toString().slice(-8)}`

  const { data: created, error } = await supabase
    .from('financial_transactions')
    .insert({
      transaction_number: txNumber,
      type: 'PENGELUARAN',
      category_id: categoryId,
      amount,
      transaction_date: transactionDate,
      description,
      proof_file_path: proofPath,
      created_by: user.id,
    })
    .select()
    .single()

  if (error) {
    return { success: false, message: 'Gagal mencatat pengeluaran: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'CREATE_FINANCIAL_EXPENSE',
    resource_type: 'financial_transactions',
    resource_id: created.id,
    metadata: {
      transaction_number: txNumber,
      amount,
      category_id: categoryId,
      description,
      transaction_date: transactionDate,
    },
  })

  revalidatePath('/dashboard/keuangan')
  revalidatePath('/dashboard/keuangan/pengeluaran')
  revalidatePath('/dashboard/keuangan/laporan')
  return { success: true, message: `Pengeluaran ${txNumber} berhasil dicatat.`, transaction: created }
}

// ==============================================================================
// 6. FINANCIAL CATEGORIES MANAGEMENT
// ==============================================================================
export async function getFinancialCategoriesList(type?: FinancialType): Promise<FinancialCategoryRow[]> {
  await requireFinanceManager()
  const supabase = await createClient()

  let query = (supabase as any)
    .from('financial_categories')
    .select(`
      id,
      name,
      type,
      description,
      created_at,
      financial_transactions (id)
    `)
    .order('name', { ascending: true })

  if (type) {
    query = query.eq('type', type)
  }

  const { data: categories, error } = await query

  if (error) {
    throw new Error('Gagal mengambil daftar kategori keuangan: ' + error.message)
  }

  // If table is completely empty, auto-seed defaults
  if (!categories || categories.length === 0) {
    const defaults = [
      { name: 'Donasi & Dana Kebajikan Umat', type: 'PEMASUKAN' as const, description: 'Pemasukan dari program donasi terverifikasi' },
      { name: 'Kotak Amal Dhammasala', type: 'PEMASUKAN' as const, description: 'Dana kebajikan kotak amal harian/mingguan' },
      { name: 'Dana Perayaan Hari Suci', type: 'PEMASUKAN' as const, description: 'Dana khusus Waisak, Asadha, Kathina' },
      { name: 'Dana Sukarela Langsung', type: 'PEMASUKAN' as const, description: 'Pemasukan langsung tanpa program donasi spesifik' },
      { name: 'Operasional Dhammasala', type: 'PENGELUARAN' as const, description: 'Biaya listrik, air, kebersihan, dan utilitas' },
      { name: 'Perawatan Fasilitas Gedung', type: 'PENGELUARAN' as const, description: 'Pemeliharaan altar, ruang meditasi, perbaikan' },
      { name: 'Perlengkapan Puja Bakti', type: 'PENGELUARAN' as const, description: 'Pembelian lilin, dupa, bunga segar, minyak pelita' },
      { name: 'Dana Bimbingan Dhamma & Sangha', type: 'PENGELUARAN' as const, description: 'Dana punna untuk Bhikkhu Sangha dan Dharmaduta' },
      { name: 'Kegiatan & Sosial Komunitas', type: 'PENGELUARAN' as const, description: 'Konsumsi kebaktian dan bakti sosial' },
    ]

    await supabase.from('financial_categories').insert(defaults)
    const { data: seeded } = await query
    return (seeded || []).map((c: any) => ({
      ...c,
      transactions_count: c.financial_transactions?.length || 0,
    }))
  }

  return (categories || []).map((c: any) => ({
    ...c,
    transactions_count: c.financial_transactions?.length || 0,
  }))
}

export async function saveFinancialCategoryAction(formData: FormData) {
  const { user } = await requireFinanceManager()
  const supabase = await createClient()

  const id = formData.get('id') as string | null
  const name = (formData.get('name') as string)?.trim()
  const type = (formData.get('type') as FinancialType) || 'PEMASUKAN'
  const description = (formData.get('description') as string)?.trim() || null

  if (!name) {
    return { success: false, message: 'Nama kategori keuangan wajib diisi.' }
  }

  if (id) {
    // Update
    const { data: updated, error } = await supabase
      .from('financial_categories')
      .update({ name, type, description })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal memperbarui kategori: ' + error.message }
    }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_FINANCIAL_CATEGORY',
      resource_type: 'financial_categories',
      resource_id: id,
      metadata: { name, type, description },
    })

    revalidatePath('/dashboard/keuangan')
    revalidatePath('/dashboard/keuangan/pemasukan')
    revalidatePath('/dashboard/keuangan/pengeluaran')
    revalidatePath('/dashboard/keuangan/laporan')
    return { success: true, message: `Kategori "${name}" berhasil diperbarui.`, category: updated }
  } else {
    // Insert
    const { data: created, error } = await supabase
      .from('financial_categories')
      .insert({ name, type, description })
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal menambahkan kategori: ' + error.message }
    }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_FINANCIAL_CATEGORY',
      resource_type: 'financial_categories',
      resource_id: created.id,
      metadata: { name, type, description },
    })

    revalidatePath('/dashboard/keuangan')
    revalidatePath('/dashboard/keuangan/pemasukan')
    revalidatePath('/dashboard/keuangan/pengeluaran')
    revalidatePath('/dashboard/keuangan/laporan')
    return { success: true, message: `Kategori "${name}" berhasil ditambahkan.`, category: created }
  }
}

export async function deleteFinancialCategoryAction(id: string) {
  const { user } = await requireFinanceManager()
  const supabase = await createClient()

  // Check if any transactions reference this category
  const { count } = await supabase
    .from('financial_transactions')
    .select('*', { count: 'exact', head: true })
    .eq('category_id', id)

  if (count && count > 0) {
    return {
      success: false,
      message: `Kategori ini tidak dapat dihapus karena digunakan pada ${count} transaksi pembukuan.`,
    }
  }

  const { data: existing } = await supabase
    .from('financial_categories')
    .select('name, type')
    .eq('id', id)
    .maybeSingle()

  const { error } = await supabase
    .from('financial_categories')
    .delete()
    .eq('id', id)

  if (error) {
    return { success: false, message: 'Gagal menghapus kategori: ' + error.message }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_FINANCIAL_CATEGORY',
    resource_type: 'financial_categories',
    resource_id: id,
    metadata: { name: existing?.name, type: existing?.type },
  })

  revalidatePath('/dashboard/keuangan')
  revalidatePath('/dashboard/keuangan/pemasukan')
  revalidatePath('/dashboard/keuangan/pengeluaran')
  revalidatePath('/dashboard/keuangan/laporan')
  return { success: true, message: 'Kategori berhasil dihapus.' }
}

// ==============================================================================
// 7. FINANCIAL REPORT DATA GENERATOR (BUKU KAS UMUM)
// ==============================================================================
export async function getFinancialReportData(options?: {
  startDate?: string
  endDate?: string
  type?: 'ALL' | FinancialType
  categoryId?: string
}): Promise<FinancialReportSummary> {
  await requireFinanceManager()
  const supabase = await createClient()

  let query = (supabase as any)
    .from('financial_transactions')
    .select(`
      id,
      transaction_number,
      type,
      category_id,
      amount,
      transaction_date,
      description,
      proof_file_path,
      donation_id,
      created_by,
      created_at,
      updated_at,
      category:financial_categories(id, name, type),
      creator:profiles!financial_transactions_created_by_fkey(id, full_name, role),
      donation:donations(id, reference_number, donor_name)
    `)
    .order('transaction_date', { ascending: true })
    .order('created_at', { ascending: true })

  if (options?.startDate) {
    query = query.gte('transaction_date', options.startDate)
  }

  if (options?.endDate) {
    query = query.lte('transaction_date', options.endDate)
  }

  if (options?.type && options.type !== 'ALL') {
    query = query.eq('type', options.type)
  }

  if (options?.categoryId && options.categoryId !== 'ALL') {
    query = query.eq('category_id', options.categoryId)
  }

  const { data: rows, error } = await query

  if (error) {
    throw new Error('Gagal mengambil laporan keuangan: ' + error.message)
  }

  const txList = (rows || []).map((r: any) => ({
    ...r,
    amount: Number(r.amount) || 0,
    proof_display_url: null,
  }))

  let totalIncome = 0
  let totalExpense = 0
  const categoryMap = new Map<string, { categoryId: string | null; categoryName: string; type: FinancialType; total: number; count: number }>()

  txList.forEach((tx: any) => {
    const amt = tx.amount
    if (tx.type === 'PEMASUKAN') {
      totalIncome += amt
    } else if (tx.type === 'PENGELUARAN') {
      totalExpense += amt
    }

    const catId = tx.category_id || 'uncategorized'
    const catName = tx.category?.name || 'Tanpa Kategori'
    const catType = tx.type

    const existing = categoryMap.get(catId) || {
      categoryId: tx.category_id,
      categoryName: catName,
      type: catType,
      total: 0,
      count: 0,
    }
    existing.total += amt
    existing.count += 1
    categoryMap.set(catId, existing)
  })

  const netBalance = totalIncome - totalExpense

  let periodLabel = 'Semua Periode'
  if (options?.startDate && options?.endDate) {
    periodLabel = `${options.startDate} s/d ${options.endDate}`
  } else if (options?.startDate) {
    periodLabel = `Mulai ${options.startDate}`
  } else if (options?.endDate) {
    periodLabel = `Sampai ${options.endDate}`
  }

  return {
    periodLabel,
    totalIncome,
    totalExpense,
    netBalance,
    transactions: txList,
    categoryBreakdown: Array.from(categoryMap.values()),
  }
}
