'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createClient as createRawSupabaseClient } from '@supabase/supabase-js'
import { getSanitizedSupabaseEnv } from '@/lib/supabase/env'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import type { UserRole } from '@/types/database'
import {
  type WebsiteSettingItem,
  DEFAULT_WEBSITE_SETTINGS,
} from '@/lib/settings/constants'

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

export async function createAdminUserAction(payload: {
  fullName: string
  email: string
  password: string
  phoneNumber?: string | null
  role: UserRole
}) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  // 1. Validation
  const fullName = payload.fullName?.trim()
  const email = payload.email?.trim().toLowerCase()
  const password = payload.password?.trim()
  const phoneNumber = payload.phoneNumber?.trim() || null
  const role = payload.role

  if (!fullName || fullName.length < 2) {
    return { success: false, message: 'Nama lengkap minimal 2 karakter.' }
  }
  if (!email || !email.includes('@')) {
    return { success: false, message: 'Format email tidak valid.' }
  }
  if (!password || password.length < 6) {
    return { success: false, message: 'Kata sandi minimal 6 karakter.' }
  }

  const { supabaseUrl, supabaseAnonKey } = getSanitizedSupabaseEnv()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

  let newUserId: string | null = null

  // 2. Create Auth User
  if (serviceRoleKey) {
    const adminAuthClient = createRawSupabaseClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { data: authData, error: authError } = await adminAuthClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        phone_number: phoneNumber,
      },
    })
    if (authError || !authData.user) {
      return {
        success: false,
        message: 'Gagal membuat akun: ' + (authError?.message || 'Error tidak diketahui.'),
      }
    }
    newUserId = authData.user.id
  } else {
    // Standalone client with persistSession false so admin's active session is not modified
    const signupClient = createRawSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { data: authData, error: authError } = await signupClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone_number: phoneNumber,
        },
      },
    })
    if (authError) {
      let friendly = authError.message
      if (friendly.includes('already registered')) {
        friendly = 'Email sudah terdaftar pada sistem.'
      }
      return { success: false, message: 'Gagal membuat akun: ' + friendly }
    }
    if (!authData.user) {
      return { success: false, message: 'Gagal membuat akun pengguna.' }
    }
    newUserId = authData.user.id
  }

  // 3. Upsert / update profile with the requested role
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .upsert({
      id: newUserId,
      full_name: fullName,
      phone_number: phoneNumber,
      role: role,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (profileError) {
    return {
      success: false,
      message: 'Akun dibuat, namun gagal mengatur role profil: ' + profileError.message,
    }
  }

  // 4. Record into Audit Log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'CREATE_USER',
    resource_type: 'profiles',
    resource_id: newUserId,
    metadata: {
      full_name: fullName,
      email: email,
      role: role,
      phone_number: phoneNumber,
      timestamp: new Date().toISOString(),
    },
  })

  revalidatePath('/dashboard/admin/pengguna')
  revalidatePath('/dashboard/admin/audit-log')

  return {
    success: true,
    message: `Pengguna ${fullName} dengan role ${role} berhasil ditambahkan.`,
    user: profileData,
  }
}

export async function updateUserProfileAndRoleAction(
  targetUserId: string,
  payload: {
    fullName: string
    phoneNumber?: string | null
    role: UserRole
  }
) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  // Safety check: Prevent admin from demoting themselves
  if (targetUserId === user.id && payload.role !== 'ADMIN') {
    return {
      success: false,
      message: 'Anda tidak dapat mengubah role akun Anda sendiri menjadi non-admin.',
    }
  }

  const trimmedName = payload.fullName?.trim()
  if (!trimmedName || trimmedName.length < 2) {
    return {
      success: false,
      message: 'Nama lengkap minimal 2 karakter.',
    }
  }

  // Get previous profile for audit
  const { data: targetProfile, error: targetError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', targetUserId)
    .single()

  if (targetError || !targetProfile) {
    return {
      success: false,
      message: 'Pengguna target tidak ditemukan.',
    }
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      full_name: trimmedName,
      phone_number: payload.phoneNumber?.trim() || null,
      role: payload.role,
      updated_at: new Date().toISOString(),
    })
    .eq('id', targetUserId)

  if (updateError) {
    return {
      success: false,
      message: 'Gagal memperbarui pengguna: ' + updateError.message,
    }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'UPDATE_USER_PROFILE_AND_ROLE',
    resource_type: 'profiles',
    resource_id: targetUserId,
    metadata: {
      previous: {
        full_name: targetProfile.full_name,
        phone_number: targetProfile.phone_number,
        role: targetProfile.role,
      },
      updated: {
        full_name: trimmedName,
        phone_number: payload.phoneNumber?.trim() || null,
        role: payload.role,
      },
      timestamp: new Date().toISOString(),
    },
  })

  revalidatePath('/dashboard/admin/pengguna')
  revalidatePath('/dashboard/admin/audit-log')

  return {
    success: true,
    message: `Data pengguna ${trimmedName} berhasil diperbarui.`,
  }
}

export async function toggleUserStatusAction(targetUserId: string, newStatus: boolean) {
  const { user } = await requireAdmin()

  // Prevent admin from deactivating themselves
  if (targetUserId === user.id && !newStatus) {
    return {
      success: false,
      message: 'Anda tidak dapat menonaktifkan akun Anda sendiri.',
    }
  }

  // Use Service Role key to bypass RLS for admin cross-user update
  const { supabaseUrl } = getSanitizedSupabaseEnv()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

  if (!serviceRoleKey) {
    return {
      success: false,
      message: 'Konfigurasi server tidak lengkap (SUPABASE_SERVICE_ROLE_KEY tidak ditemukan).',
    }
  }

  const adminClient = createRawSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  const { data: targetProfile, error: targetError } = await adminClient
    .from('profiles')
    .select('full_name, role')
    .eq('id', targetUserId)
    .single()

  if (targetError || !targetProfile) {
    return {
      success: false,
      message: 'Pengguna target tidak ditemukan.',
    }
  }

  // Update is_active status via service role (bypasses RLS)
  const { error: updateError } = await adminClient
    .from('profiles')
    .update({ is_active: newStatus, updated_at: new Date().toISOString() })
    .eq('id', targetUserId)

  if (updateError) {
    return {
      success: false,
      message: 'Gagal memperbarui status akun: ' + updateError.message,
    }
  }

  // Record audit log (use supabase client scoped to the acting admin's session)
  const supabase = await createClient()
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: newStatus ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
    resource_type: 'profiles',
    resource_id: targetUserId,
    metadata: {
      target_user_name: targetProfile.full_name,
      new_status: newStatus ? 'ACTIVE' : 'INACTIVE',
      timestamp: new Date().toISOString(),
    },
  })

  revalidatePath('/dashboard/admin/pengguna')
  revalidatePath('/dashboard/admin/audit-log')

  return {
    success: true,
    message: `Akun ${targetProfile.full_name} berhasil ${newStatus ? 'diaktifkan' : 'dinonaktifkan'}.`,
  }
}

export async function deleteUserAction(targetUserId: string) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  // Safety check: Prevent admin from deleting themselves
  if (targetUserId === user.id) {
    return {
      success: false,
      message: 'Anda tidak dapat menghapus akun Anda sendiri.',
    }
  }

  // Fetch user profile first for audit
  const { data: targetProfile, error: targetError } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', targetUserId)
    .single()

  if (targetError || !targetProfile) {
    return {
      success: false,
      message: 'Pengguna target tidak ditemukan.',
    }
  }

  // Delete profile record
  const { error: deleteError } = await supabase
    .from('profiles')
    .delete()
    .eq('id', targetUserId)

  if (deleteError) {
    return {
      success: false,
      message: 'Gagal menghapus pengguna: ' + deleteError.message,
    }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_USER',
    resource_type: 'profiles',
    resource_id: targetUserId,
    metadata: {
      deleted_user_name: targetProfile.full_name,
      role: targetProfile.role,
      timestamp: new Date().toISOString(),
    },
  })

  revalidatePath('/dashboard/admin/pengguna')
  revalidatePath('/dashboard/admin/audit-log')

  return {
    success: true,
    message: `Pengguna ${targetProfile.full_name} berhasil dihapus.`,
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

  // Image handling: can be uploaded file (File) or existing string url
  let imageUrl: string | null = (formData.get('existingImageUrl') as string)?.trim() || null
  const imageFile = formData.get('imageFile') as File | null

  if (imageFile && imageFile.size > 0 && imageFile.name) {
    try {
      // Validate file type
      if (!imageFile.type.startsWith('image/')) {
        return { success: false, message: 'File cover harus berupa gambar (JPG, PNG, WebP).' }
      }
      // Validate file size (max 5MB)
      if (imageFile.size > 5 * 1024 * 1024) {
        return { success: false, message: 'Ukuran file gambar maksimal 5MB.' }
      }

      const fileExt = imageFile.name.split('.').pop() || 'jpg'
      const fileName = `campaigns/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('content-media')
        .upload(fileName, imageFile, {
          contentType: imageFile.type,
          upsert: false,
        })

      if (uploadError) {
        console.warn('Storage upload error, falling back to base64 or previous image:', uploadError.message)
        // If storage bucket is not configured, fallback to data URL for seamless dev
        const arrayBuffer = await imageFile.arrayBuffer()
        const base64 = Buffer.from(arrayBuffer).toString('base64')
        imageUrl = `data:${imageFile.type};base64,${base64}`
      } else if (uploadData?.path) {
        const { data: publicUrlData } = supabase.storage
          .from('content-media')
          .getPublicUrl(uploadData.path)
        imageUrl = publicUrlData.publicUrl
      }
    } catch (uploadErr) {
      console.error('Upload exception:', uploadErr)
      return { success: false, message: 'Gagal mengunggah file gambar cover.' }
    }
  }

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
    const { data: updatedCampaign, error } = await supabase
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
      .select()
      .single()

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

    revalidatePath('/dashboard/admin/program-donasi')
    revalidatePath('/donasi')
    revalidatePath('/')
    return {
      success: true,
      message: `Program donasi "${title}" berhasil diperbarui.`,
      campaign: updatedCampaign,
    }
  } else {
    // Create new campaign
    const { data: newCampaign, error } = await supabase
      .from('donation_campaigns')
      .insert({
        title,
        slug,
        description,
        target_amount: targetAmount,
        current_amount: 0,
        is_active: isActive,
        image_url: imageUrl,
      })
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal membuat program baru: ' + error.message }
    }

    // Audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_CAMPAIGN',
      resource_type: 'donation_campaigns',
      resource_id: newCampaign.id,
      metadata: { title, target_amount: targetAmount },
    })

    revalidatePath('/dashboard/admin/program-donasi')
    revalidatePath('/donasi')
    revalidatePath('/')
    return {
      success: true,
      message: `Program donasi "${title}" berhasil ditambahkan.`,
      campaign: newCampaign,
    }
  }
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
  revalidatePath('/donasi')
  revalidatePath('/')
  return { success: true, message: 'Status visibilitas program berhasil diperbarui.' }
}

export async function deleteCampaignAction(id: string) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  // 1. Fetch campaign first to check if donations are attached
  const { data: campaign, error: fetchError } = await supabase
    .from('donation_campaigns')
    .select('id, title, current_amount')
    .eq('id', id)
    .single()

  if (fetchError || !campaign) {
    return { success: false, message: 'Program donasi tidak ditemukan.' }
  }

  // 2. Check if donations exist for this campaign
  const { count } = await supabase
    .from('donations')
    .select('*', { count: 'exact', head: true })
    .eq('campaign_id', id)

  if (count && count > 0) {
    return {
      success: false,
      message: `Tidak dapat menghapus program "${campaign.title}" karena sudah memiliki ${count} riwayat transaksi donasi umat. Silakan nonaktifkan visibilitas program sebagai gantinya.`,
    }
  }

  // 3. Delete campaign
  const { error: deleteError } = await supabase
    .from('donation_campaigns')
    .delete()
    .eq('id', id)

  if (deleteError) {
    return { success: false, message: 'Gagal menghapus program: ' + deleteError.message }
  }

  // 4. Record into Audit Log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_CAMPAIGN',
    resource_type: 'donation_campaigns',
    resource_id: id,
    metadata: { title: campaign.title, timestamp: new Date().toISOString() },
  })

  revalidatePath('/dashboard/admin/program-donasi')
  revalidatePath('/donasi')
  revalidatePath('/')
  return { success: true, message: `Program donasi "${campaign.title}" berhasil dihapus.` }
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
  const isActive = formData.get('isActive') === 'true'

  // QRIS Image upload handling
  let qrImageUrl: string | null = (formData.get('existingQrImageUrl') as string)?.trim() || null
  const qrImageFile = formData.get('qrImageFile') as File | null

  if (qrImageFile && qrImageFile.size > 0 && qrImageFile.name) {
    try {
      if (!qrImageFile.type.startsWith('image/')) {
        return { success: false, message: 'File QRIS harus berupa gambar (JPG, PNG, WebP).' }
      }
      if (qrImageFile.size > 5 * 1024 * 1024) {
        return { success: false, message: 'Ukuran file gambar QRIS maksimal 5MB.' }
      }

      const fileExt = qrImageFile.name.split('.').pop() || 'png'
      const fileName = `qris/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('content-media')
        .upload(fileName, qrImageFile, {
          contentType: qrImageFile.type,
          upsert: false,
        })

      if (uploadError) {
        console.warn('Storage upload error for QRIS, fallback to base64:', uploadError.message)
        const arrayBuffer = await qrImageFile.arrayBuffer()
        const base64 = Buffer.from(arrayBuffer).toString('base64')
        qrImageUrl = `data:${qrImageFile.type};base64,${base64}`
      } else if (uploadData?.path) {
        const { data: publicUrlData } = supabase.storage
          .from('content-media')
          .getPublicUrl(uploadData.path)
        qrImageUrl = publicUrlData.publicUrl
      }
    } catch (uploadErr) {
      console.error('QRIS Upload exception:', uploadErr)
      return { success: false, message: 'Gagal mengunggah file gambar QRIS.' }
    }
  }

  if (!bankName || !accountHolder || !accountNumber) {
    return { success: false, message: 'Nama bank/metode, nama pemilik, dan nomor rekening wajib diisi.' }
  }

  if (id) {
    const { data: updatedMethod, error } = await supabase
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
      .select()
      .single()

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

    revalidatePath('/dashboard/admin/metode-pembayaran')
    revalidatePath('/donasi')
    revalidatePath('/')
    return {
      success: true,
      message: `Metode pembayaran ${bankName} berhasil diperbarui.`,
      method: updatedMethod,
    }
  } else {
    const { data: newMethod, error } = await supabase
      .from('payment_methods')
      .insert({
        bank_name: bankName,
        account_holder: accountHolder,
        account_number: accountNumber,
        instructions,
        qr_image_url: qrImageUrl,
        is_active: isActive,
      })
      .select()
      .single()

    if (error) {
      return { success: false, message: 'Gagal menambahkan rekening: ' + error.message }
    }

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CREATE_PAYMENT_METHOD',
      resource_type: 'payment_methods',
      resource_id: newMethod.id,
      metadata: { bank_name: bankName, account_number: accountNumber },
    })

    revalidatePath('/dashboard/admin/metode-pembayaran')
    revalidatePath('/donasi')
    revalidatePath('/')
    return {
      success: true,
      message: `Metode pembayaran ${bankName} berhasil ditambahkan.`,
      method: newMethod,
    }
  }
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
  revalidatePath('/donasi')
  revalidatePath('/')
  return { success: true, message: 'Status metode pembayaran berhasil diperbarui.' }
}

export async function deletePaymentMethodAction(id: string) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const { data: method, error: fetchError } = await supabase
    .from('payment_methods')
    .select('id, bank_name, account_number')
    .eq('id', id)
    .single()

  if (fetchError || !method) {
    return { success: false, message: 'Metode pembayaran tidak ditemukan.' }
  }

  // Check if donations exist with this payment method
  const { count } = await supabase
    .from('donations')
    .select('*', { count: 'exact', head: true })
    .eq('payment_method_id', id)

  if (count && count > 0) {
    return {
      success: false,
      message: `Metode pembayaran "${method.bank_name}" tidak dapat dihapus karena sudah digunakan dalam ${count} transaksi donasi umat. Silakan nonaktifkan status rekening sebagai gantinya demi arsip pembukuan.`,
    }
  }

  const { error: deleteError } = await supabase
    .from('payment_methods')
    .delete()
    .eq('id', id)

  if (deleteError) {
    return { success: false, message: 'Gagal menghapus metode pembayaran: ' + deleteError.message }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_PAYMENT_METHOD',
    resource_type: 'payment_methods',
    resource_id: id,
    metadata: { bank_name: method.bank_name, account_number: method.account_number },
  })

  revalidatePath('/dashboard/admin/metode-pembayaran')
  revalidatePath('/donasi')
  revalidatePath('/')
  return { success: true, message: `Metode pembayaran ${method.bank_name} berhasil dihapus.` }
}

// ==============================================================================
// 4. AUDIT LOGS
// ==============================================================================

export interface EnrichedAuditLogRow {
  id: string
  actor_id: string | null
  action: string
  resource_type: string
  resource_id: string | null
  metadata: any
  ip_address: string | null
  created_at: string
  actor?: {
    full_name: string
    role: string
  } | null
}

export async function getAdminAuditLogsList(limit: number = 500): Promise<EnrichedAuditLogRow[]> {
  await requireAdmin()
  const supabase = await createClient()

  // 1. Auto Drop: Otomatis hapus riwayat log yang usianya sudah melewati 1 bulan (30 hari)
  const oneMonthAgo = new Date()
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)

  try {
    await (supabase as any)
      .from('audit_logs')
      .delete()
      .lt('created_at', oneMonthAgo.toISOString())
  } catch (cleanErr) {
    console.warn('Auto cleanup audit logs warning:', cleanErr)
  }

  // 2. Ambil data log aktif dalam siklus retensi 1 bulan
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

  if (!logs || logs.length === 0) {
    return []
  }

  // 3. Mengambil nama & peran aktor pelaku untuk tampilan yang informatif
  const actorIds = Array.from(new Set(logs.map((l) => l.actor_id).filter(Boolean))) as string[]
  const actorMap: Record<string, { full_name: string; role: string }> = {}

  if (actorIds.length > 0) {
    const { data: actors } = await supabase
      .from('profiles')
      .select('id, full_name, role')
      .in('id', actorIds)

    if (actors) {
      actors.forEach((act) => {
        actorMap[act.id] = { full_name: act.full_name, role: act.role }
      })
    }
  }

  return logs.map((l) => ({
    ...l,
    actor: l.actor_id && actorMap[l.actor_id] ? actorMap[l.actor_id] : null,
  }))
}

export async function cleanupExpiredAuditLogsAction() {
  await requireAdmin()
  const supabase = await createClient()

  const oneMonthAgo = new Date()
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)

  try {
    // Jalankan stored procedure jika tersedia
    const { data: rpcCount, error: rpcError } = await (supabase as any).rpc('clean_expired_audit_logs')

    if (!rpcError && typeof rpcCount === 'number') {
      revalidatePath('/dashboard/admin/audit-log')
      return {
        success: true,
        message: `Siklus retensi dijalankan: ${rpcCount} log yang berusia lebih dari 1 bulan berhasil dihapus otomatis.`,
        deletedCount: rpcCount,
      }
    }

    // Fallback: hapus langsung via client query
    const { count: deletedCount, error: deleteError } = await (supabase as any)
      .from('audit_logs')
      .delete({ count: 'exact' })
      .lt('created_at', oneMonthAgo.toISOString())

    if (deleteError) {
      return { success: false, message: 'Gagal membersihkan audit log: ' + deleteError.message }
    }

    revalidatePath('/dashboard/admin/audit-log')
    return {
      success: true,
      message: `Siklus retensi dijalankan: ${deletedCount ?? 0} log yang berusia lebih dari 1 bulan berhasil dibersihkan.`,
      deletedCount: deletedCount ?? 0,
    }
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Terjadi kendala saat pembersihan audit log.',
    }
  }
}

// ==============================================================================
// 5. WEBSITE SETTINGS & GENERAL INFO
// ==============================================================================

export async function getWebsiteSettingsList(): Promise<Record<string, WebsiteSettingItem>> {
  const { supabaseUrl, supabaseAnonKey } = getSanitizedSupabaseEnv()
  const supabase = createRawSupabaseClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })

  const result: Record<string, WebsiteSettingItem> = { ...DEFAULT_WEBSITE_SETTINGS }

  try {
    const { data: dbSettings, error } = await (supabase as any)
      .from('website_settings')
      .select('*')

    if (!error && Array.isArray(dbSettings) && dbSettings.length > 0) {
      dbSettings.forEach((item: any) => {
        result[item.key] = {
          key: item.key,
          value: item.value,
          category: (item.category as 'general' | 'contact' | 'social') || 'general',
          description: item.description || result[item.key]?.description,
          updated_at: item.updated_at,
        }
      })
    }
  } catch (err) {
    console.warn('Could not query website_settings table, using default settings:', err)
  }

  return result
}

export async function saveWebsiteSettingAction(payload: {
  key: string
  value: string
  category?: 'general' | 'contact' | 'social'
  description?: string
}) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const trimmedKey = payload.key?.trim()
  const trimmedValue = payload.value?.trim() ?? ''
  const category = payload.category || 'general'
  const description = payload.description?.trim() || null

  if (!trimmedKey) {
    return { success: false, message: 'Kunci (key) pengaturan wajib diisi.' }
  }

  // Try updating or inserting into website_settings
  try {
    const { error: upsertError } = await (supabase as any)
      .from('website_settings')
      .upsert({
        key: trimmedKey,
        value: trimmedValue,
        category,
        description,
        updated_at: new Date().toISOString(),
      })

    if (upsertError) {
      // If table is missing, return friendly guidance to run migration 03
      if (upsertError.code === 'PGRST205' || upsertError.message.includes('relation') || upsertError.message.includes('cache')) {
        return {
          success: false,
          message: 'Tabel website_settings belum tersedia di database Supabase. Silakan jalankan file migrasi schemas/03_website_settings.sql di Supabase SQL Editor.',
        }
      }
      return { success: false, message: 'Gagal menyimpan pengaturan: ' + upsertError.message }
    }
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat menyimpan pengaturan.',
    }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'UPDATE_WEBSITE_SETTING',
    resource_type: 'website_settings',
    resource_id: trimmedKey,
    metadata: { key: trimmedKey, value: trimmedValue, category },
  })

  revalidatePath('/dashboard/admin/pengaturan')
  revalidatePath('/')
  revalidatePath('/donasi')
  revalidatePath('/kegiatan')
  revalidatePath('/dashboard')

  return {
    success: true,
    message: `Pengaturan "${trimmedKey}" berhasil diperbarui.`,
    setting: {
      key: trimmedKey,
      value: trimmedValue,
      category,
      description,
      updated_at: new Date().toISOString(),
    },
  }
}

export async function saveMultipleWebsiteSettingsAction(entries: {
  key: string
  value: string
  category?: 'general' | 'contact' | 'social'
  description?: string
}[]) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  const rowsToUpsert = entries.map((e) => ({
    key: e.key.trim(),
    value: e.value?.trim() ?? '',
    category: e.category || 'general',
    description: e.description?.trim() || null,
    updated_at: new Date().toISOString(),
  }))

  try {
    const { error: upsertError } = await (supabase as any)
      .from('website_settings')
      .upsert(rowsToUpsert)

    if (upsertError) {
      if (upsertError.code === 'PGRST205' || upsertError.message.includes('relation') || upsertError.message.includes('cache')) {
        return {
          success: false,
          message: 'Tabel website_settings belum tersedia di database. Mohon eksekusi schemas/03_website_settings.sql di Supabase SQL Editor.',
        }
      }
      return { success: false, message: 'Gagal memperbarui pengaturan: ' + upsertError.message }
    }
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Terjadi kesalahan sistem.',
    }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'BATCH_UPDATE_WEBSITE_SETTINGS',
    resource_type: 'website_settings',
    metadata: { count: entries.length, keys: entries.map((e) => e.key) },
  })

  revalidatePath('/dashboard/admin/pengaturan')
  revalidatePath('/')
  revalidatePath('/donasi')
  revalidatePath('/kegiatan')
  revalidatePath('/dashboard')

  return {
    success: true,
    message: 'Seluruh pengaturan umum website Cetiya berhasil diperbarui.',
  }
}

export async function deleteWebsiteSettingAction(key: string) {
  const { user } = await requireAdmin()
  const supabase = await createClient()

  // Prevent deleting critical keys that are essential for website operation
  const criticalKeys = ['temple_name', 'address', 'phone_number', 'email']
  if (criticalKeys.includes(key)) {
    return {
      success: false,
      message: `Kunci "${key}" merupakan parameter esensial sistem dan tidak boleh dihapus. Anda hanya dapat mengubah isinya.`,
    }
  }

  const { error: deleteError } = await (supabase as any)
    .from('website_settings')
    .delete()
    .eq('key', key)

  if (deleteError) {
    return { success: false, message: 'Gagal menghapus pengaturan: ' + deleteError.message }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'DELETE_WEBSITE_SETTING',
    resource_type: 'website_settings',
    resource_id: key,
    metadata: { key },
  })

  revalidatePath('/dashboard/admin/pengaturan')
  revalidatePath('/')
  return { success: true, message: `Pengaturan "${key}" berhasil dihapus.` }
}
