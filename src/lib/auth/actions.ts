'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { loginSchema, registerSchema } from './schemas'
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

  return {
    user,
    profile: profile || {
      id: user.id,
      full_name: user.user_metadata?.full_name || 'Umat Cetiya',
      role: 'USER' as UserRole,
      phone_number: null,
      avatar_url: null,
    },
  }
}
