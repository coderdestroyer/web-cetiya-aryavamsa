import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { DonationSubmissionForm } from '@/components/donation/DonationSubmissionForm'
import { DonationClosedNotice } from '@/components/donation/DonationClosedNotice'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import {
  getPublicCampaignBySlug,
  getPublicCampaigns,
  getPublicPaymentMethods,
  isDonationFeatureEnabled,
} from '@/lib/public/actions'
import {
  Heart,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Calendar,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

interface DonasiDetailPageProps {
  params: Promise<{ slug: string }>
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(val)
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default async function DonasiDetailPage({ params }: DonasiDetailPageProps) {
  const isEnabled = await isDonationFeatureEnabled()
  if (!isEnabled) {
    return <DonationClosedNotice />
  }

  const { slug } = await params
  const [campaign, paymentMethods, allCampaigns, authData] = await Promise.all([
    getPublicCampaignBySlug(slug),
    getPublicPaymentMethods(),
    getPublicCampaigns(4),
    getCurrentUserWithProfile(),
  ])

  if (!campaign) {
    notFound()
  }

  const currentUser = authData
    ? {
        id: authData.user.id,
        email: authData.user.email || '',
        fullName:
          authData.profile?.full_name ||
          (authData.user.user_metadata?.full_name as string) ||
          '',
        phoneNumber:
          authData.profile?.phone_number ||
          (authData.user.user_metadata?.phone_number as string) ||
          null,
      }
    : null

  const related = allCampaigns.filter((c) => c.slug !== slug).slice(0, 3)

  const hasTarget = campaign.target_amount && campaign.target_amount > 0
  const percent = hasTarget
    ? Math.min(100, Math.round((campaign.current_amount / (campaign.target_amount || 1)) * 100))
    : 100

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Breadcrumb Header */}
        <section className="bg-surface border-b border-border-subtle py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs text-foreground/60 font-sans">
              <Link href="/" className="hover:text-cetiya-blue transition-colors">
                Beranda
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/donasi" className="hover:text-cetiya-blue transition-colors">
                Program Donasi
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-foreground font-semibold truncate max-w-xs sm:max-w-md">
                {campaign.title}
              </span>
            </div>
          </div>
        </section>

        {/* Detail Content & Form */}
        <section className="py-10 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Left 7 Columns: Campaign Info */}
            <div className="lg:col-span-7 space-y-8">
              {/* Back link */}
              <Link
                href="/donasi"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/70 hover:text-cetiya-blue transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Semua Program Donasi</span>
              </Link>

              {/* Cover Image Frame */}
              <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-border-subtle bg-surface-muted shadow-md">
                <Image
                  src={campaign.image_url || '/images/dana_paramita.jpg'}
                  alt={campaign.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 700px"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-surface/90 backdrop-blur-md text-buddha-bronze border border-aryavamsa-gold/40 shadow-xs">
                    {campaign.category || 'Program Kebajikan'}
                  </span>
                </div>
              </div>

              {/* Title & Progress Card */}
              <div className="space-y-4">
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-cetiya-blue-dark leading-tight">
                  {campaign.title}
                </h1>

                {/* Progress Box */}
                <div className="p-6 rounded-3xl bg-surface border-2 border-aryavamsa-gold/30 shadow-xs space-y-3">
                  <div className="flex justify-between items-baseline">
                    <div>
                      <span className="text-xs text-foreground/60 block">Dana Terverifikasi</span>
                      <strong className="font-serif text-2xl font-bold text-aryavamsa-gold-dark">
                        {formatCurrency(campaign.current_amount)}
                      </strong>
                    </div>
                    {hasTarget && (
                      <div className="text-right">
                        <span className="text-xs text-foreground/60 block">Target Donasi</span>
                        <span className="text-sm font-semibold text-foreground">
                          {formatCurrency(campaign.target_amount!)}
                        </span>
                      </div>
                    )}
                  </div>

                  {hasTarget && (
                    <div className="space-y-1">
                      <div className="w-full bg-surface-muted h-3 rounded-full overflow-hidden p-0.5 border border-border-subtle">
                        <div
                          className="bg-aryavamsa-gold h-full rounded-full transition-all duration-700 ease-out"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-foreground/65">
                        <span className="font-semibold text-emerald-700">{percent}% tercapai</span>
                        <span>
                          Mulai: {formatDate(campaign.start_date)}
                          {campaign.end_date && ` - Selesai: ${formatDate(campaign.end_date)}`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Description Content */}
              <div className="space-y-4 pt-4 border-t border-border-subtle">
                <h2 className="font-serif text-xl font-bold text-cetiya-blue-dark">
                  Tentang Program Dana Ini
                </h2>
                <div className="text-sm sm:text-base text-foreground/80 leading-relaxed space-y-4 whitespace-pre-line">
                  {campaign.description || 'Tidak ada deskripsi detail tambahan.'}
                </div>
              </div>

              {/* Paritta / Dana Blessing */}
              <div className="p-5 rounded-2xl bg-aryavamsa-gold-pale/50 border border-aryavamsa-gold/30 space-y-2">
                <div className="flex items-center gap-2 text-buddha-bronze font-semibold text-sm">
                  <Sparkles className="w-4 h-4 text-aryavamsa-gold-dark shrink-0" />
                  <span>Makna Berdana dalam Ajaran Dhamma</span>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed italic">
                  &ldquo;Danam dadatu saddhaya — Berdanalah dengan penuh keyakinan dan ketulusan hati. Dana yang diberikan tanpa kemelekatan akan melahirkan berkah kedamaian serta melenyapkan kekikiran batin.&rdquo;
                </p>
              </div>

              {/* Related Campaigns */}
              {related.length > 0 && (
                <div className="pt-6 border-t border-border-subtle space-y-4">
                  <h3 className="font-serif text-lg font-bold text-cetiya-blue-dark">
                    Program Kebajikan Lainnya
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {related.map((rel) => (
                      <Link
                        key={rel.id}
                        href={`/donasi/${rel.slug}`}
                        className="group flex gap-3 p-3 rounded-2xl border border-border-subtle bg-surface hover:shadow-md hover:border-aryavamsa-gold/60 transition-all"
                      >
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-surface-muted border border-border-subtle">
                          <Image
                            src={rel.image_url || '/images/dana_paramita.jpg'}
                            alt={rel.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <h4 className="text-xs font-bold text-cetiya-blue-dark group-hover:text-aryavamsa-gold-dark truncate">
                            {rel.title}
                          </h4>
                          <span className="text-[11px] font-bold text-aryavamsa-gold-dark block">
                            {formatCurrency(rel.current_amount)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 Columns: Interactive Donation Confirmation Form / Auth Guard */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-4">
                {/* The Interactive Form Component with Auth Guard */}
                <DonationSubmissionForm
                  campaign={campaign}
                  paymentMethods={paymentMethods}
                  currentUser={currentUser}
                />
              </div>
            </div>

          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
