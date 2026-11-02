'use client'

import { useActionState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { forgotPasswordAction } from '@/lib/auth/actions'
import { Mail, ArrowLeft, KeyRound, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'
import { toast } from 'sonner'

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, null)

  useEffect(() => {
    if (state?.message) {
      if (state.success) {
        toast.success(state.message)
      } else {
        toast.error(state.message)
      }
    }
  }, [state])

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-background text-foreground relative overflow-hidden font-sans">
      {/* Background ambient warm gold aura */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-aryavamsa-gold/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* Card Form Box */}
        <div className="bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-xl shadow-aryavamsa-gold/5 relative overflow-hidden transition-all duration-300 hover:border-aryavamsa-gold/40 font-sans">
          {/* Subtle Decorative Background Glow */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-aryavamsa-gold/10 rounded-full blur-2xl pointer-events-none" />

          {/* Back Button as Icon in the Top-Left Corner */}
          <Link
            href="/login"
            className="absolute top-4 left-4 sm:top-5 sm:left-5 p-2 rounded-xl text-foreground/60 hover:text-cetiya-blue hover:bg-surface-muted border border-border-subtle/50 hover:border-border-subtle transition-all cursor-pointer shadow-2xs group"
            title="Kembali ke Halaman Masuk"
            aria-label="Kembali ke Halaman Masuk"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          </Link>

          {/* Header & Logo */}
          <div className="text-center mb-6 pt-2">
            <Link href="/" className="inline-block group mb-3">
              <div className="relative w-14 h-14 mx-auto rounded-2xl overflow-hidden shadow-sm border border-aryavamsa-gold/30 group-hover:border-aryavamsa-gold transition-colors">
                <Image
                  src="/logo.jpeg"
                  alt="Cetiya Aryavamsa"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </Link>

            <div className="flex items-center justify-center gap-1.5 mb-1 text-[11px] font-bold uppercase tracking-widest text-aryavamsa-gold-dark">
              <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold" />
              <span>Pemulihan Akun Umat</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-cetiya-blue-dark">
              Lupa Kata Sandi?
            </h1>
            <p className="text-xs text-foreground/75 mt-1 max-w-xs mx-auto leading-relaxed">
              Masukkan alamat email akun Cetiya Anda untuk menerima tautan pemulihan kata sandi.
            </p>
          </div>

          {/* Success State Screen */}
          {state?.success ? (
            <div className="space-y-5 text-center py-2 animate-in fade-in duration-300">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto shadow-2xs">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-base font-bold text-cetiya-blue-dark">
                  Tautan Pemulihan Terkirim
                </h3>
                <p className="text-xs text-foreground/70 leading-relaxed max-w-sm mx-auto">
                  Silakan periksa kotak masuk atau folder spam email Anda. Klik tautan yang kami kirimkan untuk membuat kata sandi baru.
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/login"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-cetiya-blue hover:bg-cetiya-blue-light transition-all cursor-pointer shadow-xs"
                >
                  <span>Kembali ke Halaman Masuk</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            /* Forgot Password Form */
            <form action={formAction} className="space-y-4">
              {/* Email Field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-buddha-bronze"
                >
                  Alamat Email Akun *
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
                      <span>Mengirimkan Tautan...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4 text-aryavamsa-gold-light" />
                      <span>Kirim Tautan Pemulihan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Footer Back Link */}
          <div className="mt-6 pt-5 border-t border-border-subtle text-center text-xs text-foreground/75 font-sans">
            Sudah ingat kata sandi Anda?{' '}
            <Link
              href="/login"
              className="font-semibold text-aryavamsa-gold-dark hover:text-cetiya-blue underline-offset-2 hover:underline transition-colors"
            >
              Masuk Sekarang
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
