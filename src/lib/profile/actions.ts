'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'

export interface ProfileActionResult {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

/**
 * 1. EDIT NAMA & NOMOR TELEPON
 */
export async function updateProfileInfoAction(
  prevState: ProfileActionResult | null,
  formData: FormData
): Promise<ProfileActionResult> {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    return { success: false, message: 'Sesi login telah berakhir. Silakan login kembali.' }
  }

  const { user, profile } = authData
  const fullName = (formData.get('fullName') as string)?.trim()
  const phoneNumber = (formData.get('phoneNumber') as string)?.trim() || null

  // Validation
  const errors: Record<string, string[]> = {}
  if (!fullName || fullName.length < 2) {
    errors.fullName = ['Nama lengkap minimal 2 karakter.']
  }
  if (fullName && fullName.length > 100) {
    errors.fullName = ['Nama lengkap maksimal 100 karakter.']
  }
  if (phoneNumber && !/^[0-9+()-\s]{8,20}$/.test(phoneNumber)) {
    errors.phoneNumber = ['Format nomor telepon atau WhatsApp tidak valid (8-20 digit).']
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: 'Mohon periksa data yang Anda masukkan.',
      errors,
    }
  }

  const supabase = await createClient()

  // 1. Update public.profiles table
  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      phone_number: phoneNumber,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (profileError) {
    return {
      success: false,
      message: 'Gagal memperbarui profil: ' + profileError.message,
    }
  }

  // 2. Synchronize user_metadata in Supabase Auth
  try {
    await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        phone_number: phoneNumber,
      },
    })
  } catch (authMetaErr) {
    console.warn('Sync auth user_metadata warning:', authMetaErr)
  }

  // 3. Record Audit Log (PRD Section 763: No sensitive data)
  try {
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_PROFILE',
      resource_type: 'profiles',
      resource_id: user.id,
      metadata: {
        old_full_name: profile.full_name,
        new_full_name: fullName,
        old_phone_number: profile.phone_number,
        new_phone_number: phoneNumber,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (auditErr) {
    console.warn('Audit log insert warning:', auditErr)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/profil')
  revalidatePath('/', 'layout')

  return {
    success: true,
    message: 'Profil Anda berhasil diperbarui!',
  }
}

/**
 * 2. GANTI EMAIL
 */
export async function changeEmailAction(
  prevState: ProfileActionResult | null,
  formData: FormData
): Promise<ProfileActionResult> {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    return { success: false, message: 'Sesi login telah berakhir. Silakan login kembali.' }
  }

  const { user } = authData
  const newEmail = (formData.get('newEmail') as string)?.trim().toLowerCase()
  const currentPassword = (formData.get('currentPassword') as string)?.trim()

  const errors: Record<string, string[]> = {}
  if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    errors.newEmail = ['Format alamat email baru tidak valid.']
  }
  if (newEmail === user.email?.toLowerCase()) {
    errors.newEmail = ['Alamat email baru harus berbeda dari email Anda saat ini.']
  }
  if (!currentPassword) {
    errors.currentPassword = ['Kata sandi saat ini diperlukan untuk verifikasi keamanan.']
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: 'Mohon periksa data formulir pergantian email.',
      errors,
    }
  }

  const supabase = await createClient()

  // 1. Verify current password by signing in with current credentials
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email!,
    password: currentPassword,
  })

  if (verifyError) {
    return {
      success: false,
      message: 'Kata sandi saat ini tidak cocok. Verifikasi identitas gagal.',
    }
  }

  // 2. Request email change via Supabase Auth
  // Determine origin from request headers to construct safe callback URL
  const { headers } = await import('next/headers')
  const headerList = await headers()
  const origin = headerList.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const emailRedirectTo = `${origin}/auth/callback?next=/dashboard/profil`

  const { data: updateData, error: updateError } = await supabase.auth.updateUser(
    { email: newEmail },
    { emailRedirectTo }
  )

  if (updateError) {
    console.error('Supabase updateUser email error:', updateError)
    let msg = updateError.message
    if (msg.includes('already registered')) {
      msg = 'Alamat email ini sudah terdaftar pada akun lain.'
    } else if (msg.includes('Error sending email change email')) {
      msg = 'Gagal mengirim email konfirmasi. Pastikan konfigurasi SMTP Supabase Anda sudah aktif dan kredensial valid.'
    }
    return {
      success: false,
      message: 'Gagal memperbarui email: ' + msg,
    }
  }

  // 3. Record Audit Log (PRD Section 763: No passwords/tokens)
  try {
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'CHANGE_EMAIL_REQUESTED',
      resource_type: 'auth.users',
      resource_id: user.id,
      metadata: {
        old_email: user.email,
        new_email: newEmail,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (auditErr) {
    console.warn('Audit log insert warning:', auditErr)
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/profil')
  revalidatePath('/', 'layout')

  return {
    success: true,
    message:
      'Tautan konfirmasi telah dikirimkan ke alamat email baru Anda. Silakan buka kotak masuk atau spam email Anda untuk mengonfirmasi perubahan email.',
  }
}

/**
 * 3. GANTI PASSWORD
 */
export async function changePasswordAction(
  prevState: ProfileActionResult | null,
  formData: FormData
): Promise<ProfileActionResult> {
  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    return { success: false, message: 'Sesi login telah berakhir. Silakan login kembali.' }
  }

  const { user } = authData
  const currentPassword = (formData.get('currentPassword') as string)?.trim()
  const newPassword = (formData.get('newPassword') as string)?.trim()
  const confirmPassword = (formData.get('confirmPassword') as string)?.trim()

  const errors: Record<string, string[]> = {}
  if (!currentPassword) {
    errors.currentPassword = ['Kata sandi lama wajib diisi.']
  }
  if (!newPassword || newPassword.length < 6) {
    errors.newPassword = ['Kata sandi baru minimal 6 karakter.']
  }
  if (newPassword && newPassword === currentPassword) {
    errors.newPassword = ['Kata sandi baru harus berbeda dengan kata sandi lama Anda.']
  }
  if (newPassword !== confirmPassword) {
    errors.confirmPassword = ['Konfirmasi kata sandi baru tidak cocok.']
  }

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      message: 'Mohon periksa data kata sandi yang Anda masukkan.',
      errors,
    }
  }

  const supabase = await createClient()

  // 1. Verify current password
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email!,
    password: currentPassword,
  })

  if (verifyError) {
    return {
      success: false,
      message: 'Kata sandi lama yang Anda masukkan tidak sesuai.',
    }
  }

  // 2. Update password in Supabase Auth
  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (updateError) {
    return {
      success: false,
      message: 'Gagal memperbarui kata sandi: ' + updateError.message,
    }
  }

  // 3. Record Audit Log (PRD Section 763: No passwords/secrets stored!)
  try {
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'UPDATE_PASSWORD',
      resource_type: 'auth.users',
      resource_id: user.id,
      metadata: {
        timestamp: new Date().toISOString(),
      },
    })
  } catch (auditErr) {
    console.warn('Audit log insert warning:', auditErr)
  }

  return {
    success: true,
    message: 'Kata sandi Anda berhasil diperbarui! Silakan gunakan kata sandi baru untuk login berikutnya.',
  }
}
