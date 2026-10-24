'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import type { UserRole } from '@/types/database'

/**
 * Helper to enforce that only ADMIN can execute admin actions
 */
async function requireAdmin() {
  const authData = await getCurrentUserWithProfile()
  if (!authData || authData.profile.role !== 'ADMIN') {
    throw new Error('Akses ditolak: Anda tidak memiliki izin Administrator.')
  }
  return authData
}

// ==============================================================================
// 1. USER & ROLE MANAGEMENT
// ==============================================================================

export async function getAdminUsersList() {
  const { profile } = await requireAdmin()
  const supabase = await createClient()

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error('Gagal mengambil daftar pengguna: ' + error.message)
  }

  return profiles || []
}

export async function updateUserRoleAction(targetUserId: string, newRole: UserRole) {
  const { user, profile } = await requireAdmin()
  const supabase = await createClient()

  // Safety check: Prevent admin from demoting themselves to avoid accidental lockout
  if (targetUserId === user.id && newRole !== 'ADMIN') {
    return {
      success: false,
      message: 'Anda tidak dapat mengubah role akun Anda sendiri menjadi non-admin.',
    }
  }

  // Get current target user profile to audit previous role
  const { data: targetProfile, error: targetError } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', targetUserId)
    .single()

  if (targetError || !targetProfile) {
    return {
      success: false,
      message: 'Pengguna target tidak ditemukan.',
    }
  }

  const previousRole = targetProfile.role

  // Update role
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ role: newRole, updated_at: new Date().toISOString() })
    .eq('id', targetUserId)

  if (updateError) {
    return {
      success: false,
      message: 'Gagal mengubah role: ' + updateError.message,
    }
  }

  // Record into audit_logs (PRD Section 24)
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'UPDATE_USER_ROLE',
    resource_type: 'profiles',
    resource_id: targetUserId,
    metadata: {
      target_user_name: targetProfile.full_name,
      previous_role: previousRole,
      new_role: newRole,
      timestamp: new Date().toISOString(),
    },
  })

  revalidatePath('/dashboard/admin/pengguna')
  revalidatePath('/dashboard/admin/audit-log')

  return {
    success: true,
    message: `Role ${targetProfile.full_name} berhasil diubah dari ${previousRole} menjadi ${newRole}.`,
  }
}

// ==============================================================================
// 2. DONATION CAMPAIGN MANAGEMENT
// ==============================================================================

export async function getAdminCampaignsList() {
  await requireAdmin()
  const supabase = await createClient()

  const { data: campaigns, error } = await supabase
    .from('donation_campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error('Gagal mengambil daftar program donasi: ' + error.message)
  }

  return campaigns || []
}

export async function saveCampaignAction(formData: FormData) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const id = formData.get('id') as string | null
  const title = (formData.get('title') as string)?.trim()
  const description = (formData.get('description') as string)?.trim() || null
  const targetAmountStr = formData.get('targetAmount') as string | null
  const targetAmount = targetAmountStr ? parseFloat(targetAmountStr) : null
  const isActive = formData.get('isActive') === 'true'
  const imageUrl = (formData.get('imageUrl') as string)?.trim() || null

  if (!title) {
    return { success: false, message: 'Judul program donasi wajib diisi.' }
  }

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  if (id) {
    // Update existing campaign
    const { error } = await supabase
      .from('donation_campaigns')
      .update({
        title,
        slug,
        description,
        target_amount: targetAmount,
        is_active: isActive,
        image_url: imageUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      return { success: false, message: 'Gagal memperbarui program: ' + error.message }
    }

    // Audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_CAMPAIGN',
      resource_type: 'donation_campaigns',
      resource_id: id,
      metadata: { title, target_amount: targetAmount, is_active: isActive },
    })
  } else {
    // Create new campaign
    const { error } = await supabase.from('donation_campaigns').insert({
      title,
      slug,
      description,
      target_amount: targetAmount,
      current_amount: 0,
      is_active: isActive,
      image_url: imageUrl,
    })

    if (error) {
      return { success: false, message: 'Gagal membuat program baru: ' + error.message }
    }

    // Audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_CAMPAIGN',
      resource_type: 'donation_campaigns',
      metadata: { title, target_amount: targetAmount },
    })
  }

  revalidatePath('/dashboard/admin/program-donasi')
  revalidatePath('/#program-dana')
  return { success: true, message: 'Program donasi berhasil disimpan.' }
}

export async function toggleCampaignStatusAction(id: string, currentStatus: boolean) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const { error } = await supabase
    .from('donation_campaigns')
    .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    return { success: false, message: error.message }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'TOGGLE_CAMPAIGN_STATUS',
    resource_type: 'donation_campaigns',
    resource_id: id,
    metadata: { is_active: !currentStatus },
  })

  revalidatePath('/dashboard/admin/program-donasi')
  revalidatePath('/#program-dana')
  return { success: true, message: 'Status program berhasil diubah.' }
}

// ==============================================================================
// 3. PAYMENT METHOD MANAGEMENT
// ==============================================================================

export async function getAdminPaymentMethodsList() {
  await requireAdmin()
  const supabase = await createClient()

  const { data: methods, error } = await supabase
    .from('payment_methods')
    .select('*')
    .order('display_order', { ascending: true })

  if (error) {
    throw new Error('Gagal mengambil daftar metode pembayaran: ' + error.message)
  }

  return methods || []
}

export async function savePaymentMethodAction(formData: FormData) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const id = formData.get('id') as string | null
  const bankName = (formData.get('bankName') as string)?.trim()
  const accountHolder = (formData.get('accountHolder') as string)?.trim()
  const accountNumber = (formData.get('accountNumber') as string)?.trim()
  const instructions = (formData.get('instructions') as string)?.trim() || null
  const qrImageUrl = (formData.get('qrImageUrl') as string)?.trim() || null
  const isActive = formData.get('isActive') === 'true'

  if (!bankName || !accountHolder || !accountNumber) {
    return { success: false, message: 'Nama bank, nama pemilik, dan nomor rekening wajib diisi.' }
  }

  if (id) {
    const { error } = await supabase
      .from('payment_methods')
      .update({
        bank_name: bankName,
        account_holder: accountHolder,
        account_number: accountNumber,
        instructions,
        qr_image_url: qrImageUrl,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      return { success: false, message: 'Gagal memperbarui rekening: ' + error.message }
    }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_PAYMENT_METHOD',
      resource_type: 'payment_methods',
      resource_id: id,
      metadata: { bank_name: bankName, account_number: accountNumber },
    })
  } else {
    const { error } = await supabase.from('payment_methods').insert({
      bank_name: bankName,
      account_holder: accountHolder,
      account_number: accountNumber,
      instructions,
      qr_image_url: qrImageUrl,
      is_active: isActive,
    })

    if (error) {
      return { success: false, message: 'Gagal menambahkan rekening: ' + error.message }
    }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_PAYMENT_METHOD',
      resource_type: 'payment_methods',
      metadata: { bank_name: bankName, account_number: accountNumber },
    })
  }

  revalidatePath('/dashboard/admin/metode-pembayaran')
  revalidatePath('/#program-dana')
  return { success: true, message: 'Metode pembayaran berhasil disimpan.' }
}

export async function togglePaymentMethodStatusAction(id: string, currentStatus: boolean) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const { error } = await supabase
    .from('payment_methods')
    .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    return { success: false, message: error.message }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'TOGGLE_PAYMENT_METHOD_STATUS',
    resource_type: 'payment_methods',
    resource_id: id,
    metadata: { is_active: !currentStatus },
  })

  revalidatePath('/dashboard/admin/metode-pembayaran')
  return { success: true, message: 'Status metode pembayaran berhasil diperbarui.' }
}

// ==============================================================================
// 4. AUDIT LOGS
// ==============================================================================

export async function getAdminAuditLogsList(limit: number = 50) {
  await requireAdmin()
  const supabase = await createClient()

  const { data: logs, error } = await supabase
    .from('audit_logs')
    .select(`
      id,
      actor_id,
      action,
      resource_type,
      resource_id,
      metadata,
      ip_address,
      created_at
    `)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    throw new Error('Gagal mengambil audit log: ' + error.message)
  }

  return logs || []
}
