'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import type { DonationStatus } from '@/types/database'

export interface UserDonationItem {
  id: string
  reference_number: string
  user_id: string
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
  created_at: string
  updated_at: string
  campaign?: {
    id: string
    title: string
    slug: string
  } | null
  payment_method?: {
    id: string
    bank_name: string
    account_number: string
    account_holder: string
    qr_image_url?: string | null
  } | null
  verifications?: Array<{
    id: string
    previous_status: DonationStatus
    new_status: DonationStatus
    notes: string | null
    created_at: string
  }>
}

export interface UserDonationStats {
  totalCount: number
  pendingCount: number
  verifiedCount: number
  rejectedCount: number
  totalAmountVerified: number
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

    const { data: mediaData } = supabase.storage
      .from('content-media')
      .getPublicUrl(path)
    return mediaData?.publicUrl || null
  } catch (err) {
    console.warn('Failed to resolve proof url:', err)
    return null
  }
}

/**
 * Fetch donations for currently logged-in user
 */
export async function getMyDonationsList(
  statusFilter?: 'ALL' | DonationStatus,
  search?: string
): Promise<{ donations: UserDonationItem[]; stats: UserDonationStats }> {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    throw new Error('Akses ditolak: Anda harus login terlebih dahulu.')
  }

  const { user } = authData
  const supabase = await createClient()

  // 1. Fetch all donations of user for stats
  const { data: allUserDonations, error: statsError } = await (supabase as any)
    .from('donations')
    .select('id, amount, status')
    .eq('user_id', user.id)

  if (statsError) {
    console.error('Error fetching user donation stats:', statsError.message)
  }

  const allDonations = allUserDonations || []
  let totalCount = allDonations.length
  let pendingCount = 0
  let verifiedCount = 0
  let rejectedCount = 0
  let totalAmountVerified = 0

  allDonations.forEach((d: any) => {
    if (d.status === 'PENDING_VERIFICATION') pendingCount++
    else if (d.status === 'VERIFIED') {
      verifiedCount++
      totalAmountVerified += Number(d.amount) || 0
    } else if (d.status === 'REJECTED') rejectedCount++
  })

  // 2. Query detailed donations list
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
      created_at,
      updated_at,
      campaign:donation_campaigns(id, title, slug),
      payment_method:payment_methods(id, bank_name, account_number, account_holder, qr_image_url),
      verifications:donation_verifications(
        id,
        previous_status,
        new_status,
        notes,
        created_at
      )
    `)
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false })

  if (statusFilter && statusFilter !== 'ALL') {
    query = query.eq('status', statusFilter)
  }

  if (search && search.trim()) {
    const q = search.trim()
    query = query.or(`reference_number.ilike.%${q}%,donor_name.ilike.%${q}%`)
  }

  const { data: rows, error } = await query

  if (error) {
    throw new Error('Gagal mengambil riwayat donasi: ' + error.message)
  }

  const donations: UserDonationItem[] = await Promise.all(
    (rows || []).map(async (row: any) => {
      const proofUrl = await resolveProofUrl(supabase, row.proof_file_path)
      return {
        ...row,
        amount: Number(row.amount) || 0,
        proof_display_url: proofUrl,
      }
    })
  )

  return {
    donations,
    stats: {
      totalCount,
      pendingCount,
      verifiedCount,
      rejectedCount,
      totalAmountVerified,
    },
  }
}

/**
 * Fetch a single donation detail belonging to the user
 */
export async function getMyDonationDetail(id: string): Promise<UserDonationItem | null> {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    throw new Error('Akses ditolak: Anda harus login terlebih dahulu.')
  }

  const { user } = authData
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
      created_at,
      updated_at,
      campaign:donation_campaigns(id, title, slug),
      payment_method:payment_methods(id, bank_name, account_number, account_holder, qr_image_url),
      verifications:donation_verifications(
        id,
        previous_status,
        new_status,
        notes,
        created_at
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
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
