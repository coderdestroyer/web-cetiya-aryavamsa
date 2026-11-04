'use client'

import { Suspense, useState, useActionState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { loginAction } from '@/lib/auth/actions'
import { LogIn, ArrowLeft, AlertCircle, Lock, Mail, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton'

function LoginForm() {
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') || searchParams.get('redirect') || '/dashboard'
  const errorParam = searchParams.get('error')

  const [state, formAction, isPending] = useActionState(loginAction, null)
  const [showPassword, setShowPassword] = useState(false)

  // Determine error banner message from state or URL query parameters
  let urlErrorMessage: string | null = null
  if (errorParam === 'account_deactivated') {
    urlErrorMessage = 'Akun Anda telah dinonaktifkan oleh Administrator. Silakan hubungi sekretariat Cetiya Aryavamsa untuk informasi lebih lanjut.'
  } else if (errorParam === 'auth_callback_failed') {
    urlErrorMessage = 'Otentikasi pihak ketiga gagal. Silakan coba masuk kembali.'
  }

  return (
    <div className="bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-xl shadow-aryavamsa-gold/5 relative overflow-hidden transition-all duration-300 hover:border-aryavamsa-gold/40 font-sans">
      {/* Subtle warm decorative background glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-aryavamsa-gold/10 rounded-full blur-2xl pointer-events-none" />

      {/* Back Button as Icon in the Top-Left Corner of the Box */}
      <Link
        href="/"
        className="absolute top-4 left-4 sm:top-5 sm:left-5 p-2 rounded-xl text-foreground/60 hover:text-cetiya-blue hover:bg-surface-muted border border-border-subtle/50 hover:border-border-subtle transition-all cursor-pointer shadow-2xs group"
        title="Kembali ke Beranda Cetiya"
        aria-label="Kembali ke Beranda Cetiya"
      >
        <ArrowLeft className="w-4 h-4 text-aryavamsa-gold-dark group-hover:text-cetiya-blue group-hover:-translate-x-0.5 transition-transform" />
      </Link>

      {/* Centered Cetiya Branding & Header */}
      <div className="flex flex-col items-center text-center space-y-2 mb-6 pt-1">
        <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-aryavamsa-gold/40 shadow-sm bg-surface">
          <Image
            src="/logo.jpeg"
            alt="Logo Cetiya Aryavamsa"
            fill
            className="object-cover"
            priority
          />
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
          Masuk ke Akun
        </h1>
        <p className="text-xs sm:text-sm text-foreground/75 max-w-xs leading-relaxed">
          Akses layanan donasi, riwayat kebajikan, dan kegiatan cetiya.
        </p>
      </div>

      {/* Error Alert */}
      {(state && !state.success) || urlErrorMessage ? (
        <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs text-rose-800 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{state?.message || urlErrorMessage}</span>
        </div>
      ) : null}

      {/* Login Form Inputs */}
      <form action={formAction} className="space-y-4 font-sans">
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {/* Email Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-buddha-bronze"
          >
            Alamat Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Mail className="w-4 h-4 text-aryavamsa-gold-dark" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nama@email.com"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all placeholder:text-zinc-400"
            />
          </div>
          {state?.errors?.email && (
            <p className="text-[11px] text-rose-600 font-medium">
              {state.errors.email[0]}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-buddha-bronze"
            >
              Kata Sandi
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-semibold text-aryavamsa-gold-dark hover:text-cetiya-blue transition-colors"
            >
              Lupa Kata Sandi?
            </Link>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Lock className="w-4 h-4 text-aryavamsa-gold-dark" />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all placeholder:text-zinc-400"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-foreground cursor-pointer"
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {state?.errors?.password && (
            <p className="text-[11px] text-rose-600 font-medium">
              {state.errors.password[0]}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-cetiya-blue hover:bg-cetiya-blue-light active:bg-cetiya-blue-dark shadow-sm shadow-cetiya-blue/25 disabled:opacity-60 transition-all cursor-pointer active:scale-98"
          >
            {isPending ? (
              <>
                <CetiyaSpinner size="sm" variant="white" />
                <span>Memproses Masuk...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-aryavamsa-gold-light" />
                <span>Masuk ke Akun</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Google Sign-in Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-subtle" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-surface px-3 text-foreground/50 uppercase tracking-wider font-semibold text-[10px]">
            Atau Lanjutkan Dengan
          </span>
        </div>
      </div>

      {/* Google Sign-in Button */}
      <GoogleAuthButton redirectTo={redirectTo} />

      {/* Registration Notice */}
      <div className="mt-6 pt-5 border-t border-border-subtle text-center text-xs text-foreground/75 font-sans">
        Belum memiliki akun umat?{' '}
        <Link
          href="/register"
          className="font-semibold text-aryavamsa-gold-dark hover:text-cetiya-blue underline-offset-2 hover:underline transition-colors"
        >
          Daftar sebagai Umat Baru
        </Link>
      </div>
    </div>
  )
}

function LoginFormFallback() {
  return (
    <div className="bg-surface border border-border-subtle rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center py-16 gap-3 text-foreground/60 font-sans">
      <CetiyaSpinner size="md" variant="brand" />
      <span className="text-xs">Memuat formulir masuk...</span>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-background text-foreground relative overflow-hidden font-sans">
      {/* Background ambient warm gold aura */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-aryavamsa-gold/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Wrapped with Suspense to resolve Next.js prerender requirement */}
        <Suspense fallback={<LoginFormFallback />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
