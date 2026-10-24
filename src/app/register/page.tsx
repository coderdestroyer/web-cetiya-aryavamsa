'use client'

import { useActionState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { registerAction } from '@/lib/auth/actions'
import { UserPlus, ArrowLeft, AlertCircle, CheckCircle2, Lock, Mail, User, Phone, Shield } from 'lucide-react'

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerAction, null)

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gradient-to-b from-zinc-50 via-white to-amber-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-foreground">
      
      {/* Top back link */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg px-4 mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Kembali ke Beranda Cetiya</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-lg px-4">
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
            Pendaftaran Umat Baru
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Daftarkan diri Anda untuk kemudahan donasi dan pencatatan kegiatan
          </p>
        </div>

        {/* Card Form */}
        <div className="mt-8 bg-background border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-sm">
          
          {/* Success Notice */}
          {state?.success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-start gap-3 text-xs text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{state.message}</p>
                <div className="mt-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors"
                  >
                    <span>Menuju Halaman Login</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Error Notice */}
          {state && !state.success && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex items-start gap-3 text-xs text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{state.message}</span>
            </div>
          )}

          {!state?.success && (
            <form action={formAction} className="space-y-4">
              
              {/* Nama Lengkap */}
              <div className="space-y-1.5">
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  Nama Lengkap
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    placeholder="Nama sesuai identitas"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-zinc-400"
                  />
                </div>
                {state?.errors?.fullName && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {state.errors.fullName[0]}
                  </p>
                )}
              </div>

              {/* Nomor WhatsApp / Telepon */}
              <div className="space-y-1.5">
                <label
                  htmlFor="phoneNumber"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  Nomor WhatsApp / Telepon <span className="text-zinc-400 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    placeholder="081234567890"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-zinc-400"
                  />
                </div>
                {state?.errors?.phoneNumber && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {state.errors.phoneNumber[0]}
                  </p>
                )}
              </div>

              {/* Email */}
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

              {/* Grid 2 Cols for Passwords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Kata Sandi */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      placeholder="Min. 6 karakter"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-zinc-400"
                    />
                  </div>
                  {state?.errors?.password && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">
                      {state.errors.password[0]}
                    </p>
                  )}
                </div>

                {/* Konfirmasi Kata Sandi */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Ulangi Sandi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      placeholder="Ulangi sandi"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-zinc-400"
                    />
                  </div>
                  {state?.errors?.confirmPassword && (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">
                      {state.errors.confirmPassword[0]}
                    </p>
                  )}
                </div>
              </div>

              {/* Security policy box per PRD Section 25 */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-900 dark:text-amber-300 flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Akun Anda secara otomatis terdaftar dengan role <strong>Umat (USER)</strong>. Hak akses pengurus (Muda-mudi, Bendahara, Admin) dikelola secara terpusat oleh sekretariat Cetiya.
                </span>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 shadow-md shadow-amber-600/20 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isPending ? (
                    <span>Mendaftarkan akun...</span>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Daftar Sekarang</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Login Link */}
          <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800/80 text-center text-xs text-zinc-500 dark:text-zinc-400">
            Sudah memiliki akun?{' '}
            <Link
              href="/login"
              className="font-semibold text-amber-600 dark:text-amber-400 hover:underline"
            >
              Masuk ke Akun
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
