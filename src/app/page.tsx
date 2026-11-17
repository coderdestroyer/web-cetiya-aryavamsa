import { Navbar } from '@/components/layout/Navbar'
import { HeroSection } from '@/components/landing/HeroSection'
import { AboutSection } from '@/components/landing/AboutSection'
import { EventsSection } from '@/components/landing/EventsSection'
import { DonationSection } from '@/components/landing/DonationSection'
import { NewsSection } from '@/components/landing/NewsSection'
import { GallerySection } from '@/components/landing/GallerySection'
import { Footer } from '@/components/layout/Footer'
import { FloatingWhatsApp } from '@/components/layout/FloatingWhatsApp'
import {
  getPublicEvents,
  getPublicPosts,
  getPublicGalleries,
  getPublicCampaigns,
  getPublicPaymentMethods,
  isDonationFeatureEnabled,
} from '@/lib/public/actions'

export const revalidate = 60 // Revalidate cache every 60 seconds

export default async function Home() {
  const isDonationEnabled = await isDonationFeatureEnabled()

  const [events, posts, galleries, campaigns, paymentMethods] = await Promise.all([
    getPublicEvents(3),
    getPublicPosts(3),
    getPublicGalleries(6), // Fetch up to 6 albums for horizontal sliding carousel
    isDonationEnabled ? getPublicCampaigns(3) : Promise.resolve([]),
    isDonationEnabled ? getPublicPaymentMethods() : Promise.resolve([]),
  ])

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Navigation */}
      <Navbar isDonationEnabled={isDonationEnabled} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1. Hero: Cetiya Preview & Headline */}
        <HeroSection isDonationEnabled={isDonationEnabled} />

        {/* 2. Sambutan & Nilai Luhur Cetiya (PRD 7.1 & 8) */}
        <AboutSection />

        {/* 3. Highlight: Kegiatan & Informasi Kebaktian (PRD 7.1 & 9) */}
        <EventsSection events={events} />

        {/* 4. Highlight: Program Dana Paramita (PRD 7.1 & 12-14, 20) */}
        {isDonationEnabled && (
          <DonationSection campaigns={campaigns} paymentMethods={paymentMethods} />
        )}

        {/* 5. Highlight: Berita & Pengumuman Terbaru (PRD 7.1 & 10) */}
        <NewsSection posts={posts} />

        {/* 6. Highlight: Galeri & Dokumentasi Visual (PRD 7.1 & 11) */}
        <GallerySection galleries={galleries} />
      </main>

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />

      {/* Footer */}
      <Footer isDonationEnabled={isDonationEnabled} />
    </div>
  )
}
