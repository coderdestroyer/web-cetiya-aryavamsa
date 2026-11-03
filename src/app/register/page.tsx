'use client'

import { useState, useActionState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { registerAction } from '@/lib/auth/actions'
import { UserPlus, ArrowLeft, AlertCircle, CheckCircle2, Lock, Mail, User, Phone, Shield, Sparkles, Eye, EyeOff } from 'lucide-react'
import { CetiyaSpinner } from '@/components/ui/CetiyaSpinner'
import { GoogleAuthButton } from '@/components/auth/GoogleAuthButton'

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-background text-foreground relative overflow-hidden font-sans">
      {/* Background ambient warm gold aura */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-aryavamsa-gold/10 blur-[140px] rounded-full pointer-events-none -z-10" />

      <div className="sm:mx-auto sm:w-full sm:max-w-lg px-4">
        {/* Card Form Box */}
        <div className="bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-xl shadow-aryavamsa-gold/5 relative overflow-hidden transition-all duration-300 hover:border-aryavamsa-gold/40 font-sans">
          {/* Decorative Corner Glow */}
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
              Bergabung Bersama Kami
            </h1>
            <p className="text-xs sm:text-sm text-foreground/75 max-w-sm leading-relaxed">
              Daftarkan diri Anda untuk kemudahan penyaluran dana paramita dan riwayat kebajikan cetiya.
            </p>
          </div>

          {/* Success Notice */}
          {state?.success && (
            <div className="mb-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-3 animate-in fade-in">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-emerald-950">Pendaftaran Berhasil!</p>
                  <p className="mt-1 leading-relaxed text-emerald-800">{state.message}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-emerald-200/60">
                <Link
                  href="/login"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-cetiya-blue text-white font-semibold text-xs hover:bg-cetiya-blue-light transition-colors shadow-xs"
                >
                  <span>Menuju Halaman Masuk (Login)</span>
                </Link>
              </div>
            </div>
          )}

          {/* Error Notice */}
          {state && !state.success && (
            <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs text-rose-800 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{state.message}</span>
            </div>
          )}

          {!state?.success && (
            <form action={formAction} className="space-y-4 font-sans">
              
              {/* Nama Lengkap */}
              <div className="space-y-1.5">
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold text-buddha-bronze"
                >
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <User className="w-4 h-4 text-aryavamsa-gold-dark" />
                  </div>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    placeholder="Nama lengkap"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all placeholder:text-zinc-400"
                  />
                </div>
                {state?.errors?.fullName && (
                  <p className="text-[11px] text-rose-600 font-medium">
                    {state.errors.fullName[0]}
                  </p>
                )}
              </div>

              {/* Nomor WhatsApp / Telepon */}
              <div className="space-y-1.5">
                <label
                  htmlFor="phoneNumber"
                  className="block text-xs font-semibold text-buddha-bronze"
                >
                  Nomor WhatsApp / Telepon <span className="text-zinc-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <Phone className="w-4 h-4 text-aryavamsa-gold-dark" />
                  </div>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all placeholder:text-zinc-400"
                  />
                </div>
                {state?.errors?.phoneNumber && (
                  <p className="text-[11px] text-rose-600 font-medium">
                    {state.errors.phoneNumber[0]}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-buddha-bronze"
                >
                  Alamat Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <Mail className="w-4 h-4 text-aryavamsa-gold-dark" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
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

              {/* Grid 2 Cols for Passwords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Kata Sandi */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold text-buddha-bronze"
                  >
                    Kata Sandi <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      <Lock className="w-4 h-4 text-aryavamsa-gold-dark" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Min. 6 karakter"
                      className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all placeholder:text-zinc-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-foreground cursor-pointer"
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {state?.errors?.password && (
                    <p className="text-[11px] text-rose-600 font-medium">
                      {state.errors.password[0]}
                    </p>
                  )}
                </div>

                {/* Konfirmasi Kata Sandi */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold text-buddha-bronze"
                  >
                    Ulangi Sandi <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      <Lock className="w-4 h-4 text-aryavamsa-gold-dark" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      placeholder="Ulangi sandi"
                      className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-border-subtle bg-surface-muted/30 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-aryavamsa-gold/25 focus:border-aryavamsa-gold transition-all placeholder:text-zinc-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-400 hover:text-foreground cursor-pointer"
                      aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi sandi' : 'Tampilkan konfirmasi sandi'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {state?.errors?.confirmPassword && (
                    <p className="text-[11px] text-rose-600 font-medium">
                      {state.errors.confirmPassword[0]}
                    </p>
                  )}
                </div>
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
                      <span>Mendaftarkan Akun Anda...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 text-aryavamsa-gold-light" />
                      <span>Daftar Akun Umat</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Google Sign-in Divider (Visible when registration form is shown) */}
          {!state?.success && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border-subtle" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-surface px-3 text-foreground/50 uppercase tracking-wider font-semibold text-[10px]">
                    Atau Daftar Cepat Dengan
                  </span>
                </div>
              </div>

              {/* Google Sign-in Button */}
              <GoogleAuthButton text="Daftar dengan Google" />
            </>
          )}

          {/* Login Link */}
          <div className="mt-6 pt-5 border-t border-border-subtle text-center text-xs text-foreground/75 font-sans">
            Sudah memiliki akun umat?{' '}
            <Link
              href="/login"
              className="font-semibold text-aryavamsa-gold-dark hover:text-cetiya-blue underline-offset-2 hover:underline transition-colors"
            >
              Masuk ke Akun
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
