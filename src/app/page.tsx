import { Navbar } from '@/components/layout/Navbar'
import { HeroSection } from '@/components/landing/HeroSection'
import { EventsSection } from '@/components/landing/EventsSection'
import { DonationSection } from '@/components/landing/DonationSection'
import { GallerySection } from '@/components/landing/GallerySection'
import { Footer } from '@/components/layout/Footer'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1. Hero: Cetiya Preview & Keterangan */}
        <HeroSection />

        {/* 2. Highlight: Kegiatan & Informasi Kebaktian */}
        <EventsSection />

        {/* 3. Highlight: Program Dana Paramita (Rekening & QRIS) */}
        <DonationSection />

        {/* 4. Highlight: Galeri & Dokumentasi Cetiya */}
        <GallerySection />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
