'use client'

import { Suspense, useActionState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { loginAction } from '@/lib/auth/actions'
import { LogIn, ArrowLeft, AlertCircle, Lock, Mail, Loader2 } from 'lucide-react'

function LoginForm() {
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') || '/dashboard'

  const [state, formAction, isPending] = useActionState(loginAction, null)

  return (
    <div className="mt-8 bg-background border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
      {/* Error Alert */}
      {state && !state.success && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex items-start gap-3 text-xs text-rose-800 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {/* Email Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            Alamat Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nama@email.com"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-zinc-400"
            />
          </div>
          {state?.errors?.email && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              {state.errors.email[0]}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Kata Sandi
            </label>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-zinc-400"
            />
          </div>
          {state?.errors?.password && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              {state.errors.password[0]}
            </p>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 shadow-md shadow-amber-600/20 disabled:opacity-50 transition-all cursor-pointer"
          >
            {isPending ? (
              <span>Sedang memproses...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Masuk ke Akun</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Registration Notice */}
      <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800/80 text-center text-xs text-zinc-500 dark:text-zinc-400">
        Belum memiliki akun?{' '}
        <Link
          href="/register"
          className="font-semibold text-amber-600 dark:text-amber-400 hover:underline"
        >
          Daftar sebagai Umat
        </Link>
      </div>
    </div>
  )
}

function LoginFormFallback() {
  return (
    <div className="mt-8 bg-background border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center py-12 gap-3 text-zinc-400">
      <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
      <span className="text-xs">Memuat formulir masuk...</span>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gradient-to-b from-zinc-50 via-white to-amber-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-foreground">
      {/* Top back link */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Kembali ke Beranda Cetiya</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-block relative w-16 h-16 rounded-full overflow-hidden border-2 border-amber-500/30 shadow-md">
            <Image
              src="/logo.jpeg"
              alt="Logo Cetiya Aryavamsa"
              fill
              className="object-cover"
              priority
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Masuk ke Akun
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Portal Umat & Pengurus Cetiya Aryavamsa
          </p>
        </div>

        {/* Wrapped with Suspense to resolve Next.js blocking-prerender-client-hook */}
        <Suspense fallback={<LoginFormFallback />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
