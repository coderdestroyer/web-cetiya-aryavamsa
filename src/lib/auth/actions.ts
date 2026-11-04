'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './schemas'
import type { UserRole } from '@/types/database'

export interface AuthState {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export async function loginAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const redirectTo = (formData.get('redirectTo') as string) || '/dashboard'

  const validated = loginSchema.safeParse({ email, password })
  if (!validated.success) {
    return {
      success: false,
      message: 'Mohon periksa data yang Anda masukkan.',
      errors: validated.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: validated.data.email,
    password: validated.data.password,
  })

  if (error) {
    let friendlyMessage = 'Email atau password salah.'
    if (error.message.includes('Email not confirmed')) {
      friendlyMessage = 'Email Anda belum dikonfirmasi. Silakan periksa kotak masuk atau spam email Anda.'
    } else if (error.message.includes('Invalid login credentials')) {
      friendlyMessage = 'Email atau kata sandi tidak cocok. Silakan coba lagi.'
    }

    return {
      success: false,
      message: friendlyMessage,
    }
  }

  // Check if account is deactivated by Admin
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_active')
      .eq('id', user.id)
      .maybeSingle()

    if (profile && profile.is_active === false) {
      await supabase.auth.signOut()
      return {
        success: false,
        message: 'Akun Anda telah dinonaktifkan oleh Administrator. Silakan hubungi sekretariat Cetiya Aryavamsa.',
      }
    }
  }

  // Login successful
  redirect(redirectTo)
}

export async function registerAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const fullName = formData.get('fullName') as string
  const phoneNumber = formData.get('phoneNumber') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string

  const validated = registerSchema.safeParse({
    fullName,
    phoneNumber,
    email,
    password,
    confirmPassword,
  })

  if (!validated.success) {
    return {
      success: false,
      message: 'Mohon periksa formulir pendaftaran.',
      errors: validated.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()

  // PRD Rule: Public registration ALWAYS defaults to USER
  const { data, error } = await supabase.auth.signUp({
    email: validated.data.email,
    password: validated.data.password,
    options: {
      data: {
        full_name: validated.data.fullName,
        phone_number: validated.data.phoneNumber || null,
      },
    },
  })

  if (error) {
    let friendlyMessage = 'Pendaftaran gagal: ' + error.message
    if (error.message.includes('already registered')) {
      friendlyMessage = 'Email ini sudah terdaftar. Silakan login ke akun Anda.'
    } else if (error.message.includes('Password should be')) {
      friendlyMessage = 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.'
    }

    return {
      success: false,
      message: friendlyMessage,
    }
  }

  // Update profile with phone_number if trigger didn't pick it up
  if (data.user?.id && validated.data.phoneNumber) {
    await supabase
      .from('profiles')
      .update({
        phone_number: validated.data.phoneNumber,
        full_name: validated.data.fullName,
      })
      .eq('id', data.user.id)
  }

  // Check if session was created automatically or if email confirmation is required
  if (data.session) {
    redirect('/dashboard')
  }

  return {
    success: true,
    message: 'Pendaftaran berhasil! Akun Anda telah dibuat. Silakan login untuk melanjutkan.',
  }
}

export async function logoutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function forgotPasswordAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string

  const validated = forgotPasswordSchema.safeParse({ email })
  if (!validated.success) {
    return {
      success: false,
      message: 'Mohon periksa alamat email yang Anda masukkan.',
      errors: validated.error.flatten().fieldErrors,
    }
  }

  // Determine origin from request headers to construct redirectTo callback
  const headerList = await headers()
  const origin = headerList.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const redirectTo = `${origin}/auth/callback?next=/reset-password`

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(validated.data.email, {
    redirectTo,
  })

  if (error) {
    console.error('Supabase resetPasswordForEmail error:', error)
    let friendly = error.message
    if (error.message.includes('Error sending recovery email')) {
      friendly = 'Gagal mengirim email pemulihan. Pastikan pengaturan SMTP di Supabase sudah benar dan kredensial valid.'
    }
    return {
      success: false,
      message: friendly || 'Gagal mengirim instruksi pemulihan kata sandi.',
    }
  }

  return {
    success: true,
    message: 'Tautan pemulihan kata sandi telah dikirimkan ke email Anda. Silakan periksa kotak masuk atau folder spam.',
  }
}

export async function resetPasswordAction(
  prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string

  const validated = resetPasswordSchema.safeParse({ password, confirmPassword })
  if (!validated.success) {
    return {
      success: false,
      message: 'Mohon periksa kata sandi baru yang Anda masukkan.',
      errors: validated.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: validated.data.password,
  })

  if (error) {
    let friendly = error.message
    if (error.message.includes('Auth session missing')) {
      friendly = 'Sesi pemulihan tidak valid atau telah kedaluwarsa. Silakan ajukan tautan reset baru.'
    } else if (error.message.includes('Password should be')) {
      friendly = 'Kata sandi baru terlalu lemah. Gunakan minimal 6 karakter.'
    }
    return {
      success: false,
      message: friendly,
    }
  }

  return {
    success: true,
    message: 'Kata sandi Anda berhasil diperbarui! Anda kini dapat masuk kembali.',
  }
}

export async function signInWithGoogleAction(redirectToPath: string = '/dashboard') {
  const headerList = await headers()
  const origin = headerList.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(redirectToPath)}`

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: callbackUrl,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  })

  if (error || !data.url) {
    throw new Error(error?.message || 'Gagal memulai otentikasi Google.')
  }

  redirect(data.url)
}

export async function getCurrentUserWithProfile() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Guard: If account is deactivated, immediately terminate session
  if (profile && profile.is_active === false) {
    await supabase.auth.signOut()
    return null
  }

  return {
    user,
    profile: profile || {
      id: user.id,
      full_name: user.user_metadata?.full_name || 'Umat Cetiya',
      role: 'USER' as UserRole,
      phone_number: null,
      avatar_url: null,
      is_active: true,
    },
  }
}
