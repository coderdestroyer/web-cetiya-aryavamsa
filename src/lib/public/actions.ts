'use server'

import { revalidatePath } from 'next/cache'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { getSanitizedSupabaseEnv } from '@/lib/supabase/env'
import { getCurrentUserWithProfile } from '@/lib/auth/actions'
import type { Database, ContentStatus } from '@/types/database'

function createPublicClient() {
  const { supabaseUrl, supabaseAnonKey } = getSanitizedSupabaseEnv()
  return createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  })
}

// ==============================================================================
// PUBLIC DATA TYPES
// ==============================================================================

export interface PublicEventItem {
  id: string
  title: string
  slug: string
  category: string
  short_description: string | null
  description: string | null
  cover_image_url: string | null
  start_date: string
  end_date: string | null
  time_text: string | null
  location: string
  status: ContentStatus
  author_name?: string | null
  campaign_id?: string | null
  campaign?: {
    id: string
    title: string
    slug: string
    target_amount: number | null
    current_amount: number
    is_active: boolean
  } | null
}

export interface PublicPostItem {
  id: string
  title: string
  slug: string
  summary: string | null
  content: string
  cover_image_url: string | null
  category: string
  published_at: string | null
  created_at: string
  author_name?: string | null
}

export interface PublicGalleryImageItem {
  id: string
  image_url: string
  caption: string | null
  display_order: number
}

export interface PublicGalleryItem {
  id: string
  title: string
  slug: string
  description: string | null
  event_date: string | null
  created_at: string
  preview_image: string
  images: PublicGalleryImageItem[]
  images_count: number
}

export interface PublicCampaignItem {
  id: string
  title: string
  slug: string
  category?: string
  description: string | null
  image_url: string | null
  target_amount: number | null
  current_amount: number
  start_date: string
  end_date: string | null
  is_active: boolean
  percent: number
}

export interface PublicPaymentMethodItem {
  id: string
  bank_name: string
  account_holder: string
  account_number: string
  qr_image_url: string | null
  instructions: string | null
  is_active: boolean
  display_order: number
}

// ==============================================================================
// CURATED DEFAULTS (Graceful Fallback if DB table has 0 published entries)
// ==============================================================================

const DEFAULT_EVENTS: PublicEventItem[] = [
  {
    id: 'default-1',
    title: 'Puja Bakti Umum & Ceramah Dhamma',
    slug: 'puja-bakti-umum-ceramah-dhamma',
    category: 'Rutin Mingguan',
    short_description: 'Pelafalan paritta suci, meditasi bimbingan, serta pembabaran Dhamma mendalam oleh Bhikkhu Sangha / Pandita tamu.',
    description: 'Puja Bakti Umum Cetiya Aryavamsa diselenggarakan secara rutin setiap hari Minggu pagi untuk menumbuhkan keyakinan (Saddha) dan ketenangan batin. Rangkaian kebaktian meliputi penyalaan lilin dan dupa di hadapan altar Buddha Sakyamuni, pelafalan paritta suci perlindungan, meditasi pernapasan bimbingan (Anapanasati Bhavana), serta ceramah Dhamma interaktif.',
    cover_image_url: '/images/kegiatan_puja_bakti.jpg',
    start_date: '2026-11-01T09:00:00Z',
    end_date: null,
    time_text: '09:00 - 11:00 WIB',
    location: 'Dhammasala Utama Cetiya Aryavamsa',
    status: 'PUBLISHED',
    author_name: 'Pengurus Cetiya',
  },
  {
    id: 'default-2',
    title: 'Sekolah Minggu Buddhis (SMB)',
    slug: 'sekolah-minggu-buddhis-smb',
    category: 'Pendidikan Anak & Remaja',
    short_description: 'Penanaman budi pekerti luhur, kisah inspiratif Jataka, pengenalan bahasa Pali dasar, dan lagu-lagu Dhamma ceria.',
    description: 'Sekolah Minggu Buddhis Aryavamsa membimbing anak-anak usia 5 sampai 17 tahun dalam memahami nilai-nilai moralitas, cinta kasih, bakti kepada orang tua, serta pengenalan dasar meditasi hening dengan metode belajar yang menyenangkan, interaktif, dan penuh sukacita.',
    cover_image_url: '/images/sekolah_minggu.jpg',
    start_date: '2026-11-01T09:00:00Z',
    end_date: null,
    time_text: '09:00 - 10:30 WIB',
    location: 'Ruang Kelas Arya Dhamma',
    status: 'PUBLISHED',
    author_name: 'Tim Pendidik SMB',
  },
  {
    id: 'default-3',
    title: 'Latihan Meditasi & Diskusi Sutta',
    slug: 'latihan-meditasi-diskusi-sutta',
    category: 'Pengembangan Batin',
    short_description: 'Praktik Vipassana Bhavana bersama untuk menenangkan batin dan melatih kesadaran penuh (mindfulness) dalam keseharian.',
    description: 'Kelas meditasi dan telaah ajaran Sang Buddha dikhususkan bagi umat dan simpatisan yang ingin melatih kesadaran diri (Sati), meredakan kegelisahan pikiran, serta mendiskusikan penerapan intisari sutta dalam kehidupan bermasyarakat dan profesional modern.',
    cover_image_url: '/images/dana_paramita.jpg',
    start_date: '2026-11-04T19:30:00Z',
    end_date: null,
    time_text: '19:30 - 21:00 WIB',
    location: 'Ruang Meditasi Hening',
    status: 'PUBLISHED',
    author_name: 'Pandita Dhamma',
  },
]

const DEFAULT_POSTS: PublicPostItem[] = [
  {
    id: 'default-p1',
    title: 'Persiapan Menyambut Rangkaian Hari Suci Trisuci Waisak 2570 TB',
    slug: 'persiapan-menyambut-rangkaian-hari-suci-trisuci-waisak-2570-tb',
    summary: 'Panitia Waisak Cetiya Aryavamsa mengundang segenap umat untuk berpartisipasi dalam perayaan puja pelita, pradaksina, dan meditasi detik-detik Waisak.',
    content: 'Dengan penuh sukacita Dhamma, kami mengumumkan bahwa perayaan Hari Suci Trisuci Waisak tahun ini akan dipusatkan di Dhammasala Utama Cetiya Aryavamsa. Rangkaian acara meliputi penyalaan seribu pelita perdamaian, pembacaan paritta suci semalam suntuk, meditasi menyambut detik-detik purnama siddhi, serta pradaksina mengelilingi altar suci bersama keluarga besar umat Cetiya. Umat diharapkan mengenakan pakaian putih yang sopan dan hadir tepat waktu.',
    cover_image_url: '/images/cetiya_hero.jpg',
    category: 'BERITA',
    published_at: '2026-10-28T08:00:00Z',
    created_at: '2026-10-28T08:00:00Z',
    author_name: 'Pengurus Cetiya',
  },
  {
    id: 'default-p2',
    title: 'Aksi Peduli Kasih: Bakti Sosial & Donor Darah Bersama PMI',
    slug: 'aksi-peduli-kasih-bakti-sosial-donor-darah-bersama-pmi',
    summary: 'Wujud nyata praktik cinta kasih (Metta) melalui sumbangsih darah dan pembagian paket sembako bagi masyarakat sekitar cetiya yang membutuhkan.',
    content: 'Muda-Mudi Cetiya Aryavamsa bekerja sama dengan Palang Merah Indonesia menyelenggarakan kegiatan donor darah dan penyaluran 150 paket sembako cinta kasih. Kebajikan ini merupakan wujud pengamalan ajaran luhur Sang Buddha untuk menebarkan welas asih tanpa memandang perbedaan golongan dan suku.',
    cover_image_url: '/images/kegiatan_puja_bakti.jpg',
    category: 'BERITA',
    published_at: '2026-10-20T09:00:00Z',
    created_at: '2026-10-20T09:00:00Z',
    author_name: 'Muda-Mudi Aryavamsa',
  },
  {
    id: 'default-p3',
    title: 'Pembukaan Pendaftaran Kelas Bimbingan Meditasi Sadar Batin Pemula',
    slug: 'pembukaan-pendaftaran-kelas-bimbingan-meditasi-sadar-batin-pemula',
    summary: 'Program pembimbingan intensif 4 sesi untuk melatih teknik dasar Anapanasati dan relaksasi pikiran dalam menghadapi stres kehidupan sehari-hari.',
    content: 'Cetiya Aryavamsa membuka pendaftaran kelas bimbingan meditasi bagi pemula. Program ini terdiri dari 4 kali pertemuan setiap hari Rabu malam, dibimbing langsung oleh pengajar meditasi berpengalaman. Peserta akan mempelajari postur tubuh yang benar, teknik mengamati napas, serta mengikis ketegangan pikiran.',
    cover_image_url: '/images/dana_paramita.jpg',
    category: 'PENGUMUMAN',
    published_at: '2026-10-15T10:00:00Z',
    created_at: '2026-10-15T10:00:00Z',
    author_name: 'Pandita Dhamma',
  },
]

const DEFAULT_GALLERIES: PublicGalleryItem[] = [
  {
    id: 'default-g1',
    title: 'Dhammasala Utama & Altar Buddha Sakyamuni',
    slug: 'dhammasala-utama-altar-buddha-sakyamuni',
    description: 'Ruang sakral yang damai untuk puja bakti, pelafalan paritta suci, serta latihan meditasi hening umat.',
    event_date: '2026-10-30',
    created_at: '2026-10-30T00:00:00Z',
    preview_image: '/images/cetiya_hero.jpg',
    images: [
      { id: 'img-1', image_url: '/images/cetiya_hero.jpg', caption: 'Altar Utama Buddha Sakyamuni', display_order: 0 },
      { id: 'img-2', image_url: '/images/kegiatan_puja_bakti.jpg', caption: 'Suasana Dhammasala saat puja bakti', display_order: 1 },
    ],
    images_count: 2,
  },
  {
    id: 'default-g2',
    title: 'Puja Bakti Bersama & Pelafalan Paritta Suci',
    slug: 'puja-bakti-bersama-pelafalan-paritta-suci',
    description: 'Kebersamaan umat dalam melafalkan paritta perlindungan dan mendengarkan ceramah Dhamma.',
    event_date: '2026-10-25',
    created_at: '2026-10-25T00:00:00Z',
    preview_image: '/images/kegiatan_puja_bakti.jpg',
    images: [
      { id: 'img-3', image_url: '/images/kegiatan_puja_bakti.jpg', caption: 'Pelafalan Paritta Bersama Umat', display_order: 0 },
    ],
    images_count: 1,
  },
  {
    id: 'default-g3',
    title: 'Pelita & Persembahan Teratai di Hadapan Altar',
    slug: 'pelita-persembahan-teratai-di-hadapan-altar',
    description: 'Penyalaan pelita sebagai simbol penerang kegelapan batin dengan cahaya Dhamma.',
    event_date: '2026-10-20',
    created_at: '2026-10-20T00:00:00Z',
    preview_image: '/images/dana_paramita.jpg',
    images: [
      { id: 'img-4', image_url: '/images/dana_paramita.jpg', caption: 'Persembahan Bunga Teratai & Pelita', display_order: 0 },
    ],
    images_count: 1,
  },
  {
    id: 'default-g4',
    title: 'Sekolah Minggu Buddhis: Kelas Budi Pekerti Anak',
    slug: 'sekolah-minggu-buddhis-kelas-budi-pekerti-anak',
    description: 'Aktivitas belajar nilai-nilai moralitas luhur dan kreativitas anak-anak dalam suasana ceria.',
    event_date: '2026-10-18',
    created_at: '2026-10-18T00:00:00Z',
    preview_image: '/images/sekolah_minggu.jpg',
    images: [
      { id: 'img-5', image_url: '/images/sekolah_minggu.jpg', caption: 'Kegiatan Kreatif Anak Sekolah Minggu', display_order: 0 },
    ],
    images_count: 1,
  },
]

const DEFAULT_CAMPAIGNS: PublicCampaignItem[] = [
  {
    id: 'default-c1',
    title: 'Dana Operasional & Pelita Altar Cetiya',
    slug: 'dana-operasional-pelita-altar-cetiya',
    category: 'Rutin Bulanan',
    description: 'Pemeliharaan kebersihan dhammasala, penyediaan lilin pelita, dupa harum, bunga segar altar, serta utilitas sarana ibadah.',
    image_url: '/images/cetiya_hero.jpg',
    target_amount: 15000000,
    current_amount: 11250000,
    start_date: '2026-10-01',
    end_date: null,
    is_active: true,
    percent: 75,
  },
  {
    id: 'default-c2',
    title: 'Dana Jubah & Sangha Dana Suci',
    slug: 'dana-jubah-sangha-dana-suci',
    category: 'Pemberian Luhur',
    description: 'Penyediaan jubah suci, obat-obatan, dan empat kebutuhan pokok bagi Bhikkhu Sangha dalam memelihara kelestarian Dhamma.',
    image_url: '/images/dana_paramita.jpg',
    target_amount: 25000000,
    current_amount: 18400000,
    start_date: '2026-10-01',
    end_date: null,
    is_active: true,
    percent: 74,
  },
  {
    id: 'default-c3',
    title: 'Dana Pendidikan Sekolah Minggu Buddhis',
    slug: 'dana-pendidikan-sekolah-minggu-buddhis',
    category: 'Edukasi Moralitas',
    description: 'Pengadaan modul Dhamma bergambar, buku cerita kebajikan, sarana belajar interaktif, dan apresiasi kebajikan anak-anak.',
    image_url: '/images/sekolah_minggu.jpg',
    target_amount: 8000000,
    current_amount: 5600000,
    start_date: '2026-10-01',
    end_date: null,
    is_active: true,
    percent: 70,
  },
]

const DEFAULT_PAYMENTS: PublicPaymentMethodItem[] = [
  {
    id: 'default-pay-1',
    bank_name: 'Bank Central Asia (BCA)',
    account_holder: 'YAYASAN CETIYA ARYAVAMSA',
    account_number: '546-088-9911',
    qr_image_url: null,
    instructions: 'Transfer melalui ATM, Mobile Banking, atau Internet Banking ke rekening resmi Cetiya Aryavamsa.',
    is_active: true,
    display_order: 1,
  },
  {
    id: 'default-pay-2',
    bank_name: 'QRIS Cetiya Aryavamsa',
    account_holder: 'YAYASAN CETIYA ARYAVAMSA',
    account_number: 'NMID: ID102003889123',
    qr_image_url: '/logo.jpeg',
    instructions: 'Pindai barcode QRIS melalui aplikasi e-wallet (GoPay, OVO, Dana) atau mobile banking Anda.',
    is_active: true,
    display_order: 2,
  },
]

// ==============================================================================
// PUBLIC GETTERS
// ==============================================================================

/**
 * 1. Fetch published events for landing page & public agenda page
 */
export async function getPublicEvents(limit?: number): Promise<PublicEventItem[]> {
  try {
    const supabase = createPublicClient()

    let query = supabase
      .from('events')
      .select(`
        id,
        title,
        slug,
        short_description,
        description,
        cover_image_url,
        start_date,
        end_date,
        time_text,
        location,
        status,
        author:profiles(full_name)
      `)
      .eq('status', 'PUBLISHED')
      .order('start_date', { ascending: true })

    if (limit && limit > 0) {
      query = query.limit(limit)
    }

    const { data: rows, error } = await query

    if (error || !rows || rows.length === 0) {
      return limit ? DEFAULT_EVENTS.slice(0, limit) : DEFAULT_EVENTS
    }

    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      category: 'Agenda Cetiya',
      short_description: r.short_description || r.description?.slice(0, 150) || null,
      description: r.description,
      cover_image_url: r.cover_image_url || '/images/kegiatan_puja_bakti.jpg',
      start_date: r.start_date,
      end_date: r.end_date,
      time_text: r.time_text || 'Pagi hari',
      location: r.location || 'Dhammasala Cetiya Aryavamsa',
      status: r.status,
      author_name: r.author?.full_name || 'Pengurus Cetiya',
    }))
  } catch (err) {
    console.error('Error in getPublicEvents:', err)
    return limit ? DEFAULT_EVENTS.slice(0, limit) : DEFAULT_EVENTS
  }
}

/**
 * Fetch a single published event by slug
 */
export async function getPublicEventBySlug(slug: string): Promise<PublicEventItem | null> {
  try {
    const supabase = createPublicClient()

    let r: any = null
    const { data, error } = await supabase
      .from('events')
      .select(`
        id,
        title,
        slug,
        short_description,
        description,
        cover_image_url,
        start_date,
        end_date,
        time_text,
        location,
        status,
        campaign_id,
        author:profiles(full_name),
        campaign:donation_campaigns(id, title, slug, target_amount, current_amount, is_active)
      `)
      .eq('slug', slug)
      .eq('status', 'PUBLISHED')
      .maybeSingle()

    if (error) {
      // Defensive fallback if campaign_id column / relation is not yet in Supabase schema cache
      console.warn('Relational campaign query failed, falling back to base event query:', error.message)
      const { data: baseData } = await supabase
        .from('events')
        .select(`
          id,
          title,
          slug,
          short_description,
          description,
          cover_image_url,
          start_date,
          end_date,
          time_text,
          location,
          status,
          author:profiles(full_name)
        `)
        .eq('slug', slug)
        .eq('status', 'PUBLISHED')
        .maybeSingle()
      r = baseData
    } else {
      r = data
    }

    if (r) {
      const rawCamp: any = (r as any).campaign
      const activeCampaign =
        rawCamp && rawCamp.is_active
          ? {
              id: rawCamp.id,
              title: rawCamp.title,
              slug: rawCamp.slug,
              target_amount: rawCamp.target_amount ? Number(rawCamp.target_amount) : null,
              current_amount: Number(rawCamp.current_amount) || 0,
              is_active: Boolean(rawCamp.is_active),
            }
          : null

      return {
        id: r.id,
        title: r.title,
        slug: r.slug,
        category: 'Agenda Cetiya',
        short_description: r.short_description || r.description?.slice(0, 150) || null,
        description: r.description,
        cover_image_url: r.cover_image_url || '/images/kegiatan_puja_bakti.jpg',
        start_date: r.start_date,
        end_date: r.end_date,
        time_text: r.time_text || '09:00 WIB',
        location: r.location || 'Dhammasala Cetiya Aryavamsa',
        status: r.status,
        campaign_id: r.campaign_id || null,
        campaign: activeCampaign,
        author_name: (r as any).author?.full_name || 'Pengurus Cetiya',
      }
    }

    // Fallback to default
    const fallback = DEFAULT_EVENTS.find((e) => e.slug === slug)
    return fallback || null
  } catch (err) {
    console.error('Error in getPublicEventBySlug:', err)
    return DEFAULT_EVENTS.find((e) => e.slug === slug) || null
  }
}

/**
 * 2. Fetch published news and announcements
 */
export async function getPublicPosts(limit?: number, category?: string): Promise<PublicPostItem[]> {
  try {
    const supabase = createPublicClient()

    let query = supabase
      .from('posts')
      .select(`
        id,
        title,
        slug,
        summary,
        content,
        cover_image_url,
        category,
        published_at,
        created_at,
        author:profiles(full_name)
      `)
      .eq('status', 'PUBLISHED')
      .order('published_at', { ascending: false })

    if (category && category !== 'ALL') {
      query = query.eq('category', category)
    }

    if (limit && limit > 0) {
      query = query.limit(limit)
    }

    const { data: rows, error } = await query

    if (error || !rows || rows.length === 0) {
      return limit ? DEFAULT_POSTS.slice(0, limit) : DEFAULT_POSTS
    }

    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      summary: r.summary || r.content?.slice(0, 140) || null,
      content: r.content,
      cover_image_url: r.cover_image_url || '/images/cetiya_hero.jpg',
      category: r.category || 'BERITA',
      published_at: r.published_at || r.created_at,
      created_at: r.created_at,
      author_name: r.author?.full_name || 'Pengurus Cetiya',
    }))
  } catch (err) {
    console.error('Error in getPublicPosts:', err)
    return limit ? DEFAULT_POSTS.slice(0, limit) : DEFAULT_POSTS
  }
}

/**
 * Fetch a single post by slug
 */
export async function getPublicPostBySlug(slug: string): Promise<PublicPostItem | null> {
  try {
    const supabase = createPublicClient()

    const { data: r, error } = await supabase
      .from('posts')
      .select(`
        id,
        title,
        slug,
        summary,
        content,
        cover_image_url,
        category,
        published_at,
        created_at,
        author:profiles(full_name)
      `)
      .eq('slug', slug)
      .eq('status', 'PUBLISHED')
      .maybeSingle()

    if (r) {
      return {
        id: r.id,
        title: r.title,
        slug: r.slug,
        summary: r.summary || r.content?.slice(0, 140) || null,
        content: r.content,
        cover_image_url: r.cover_image_url || '/images/cetiya_hero.jpg',
        category: r.category || 'BERITA',
        published_at: r.published_at || r.created_at,
        created_at: r.created_at,
        author_name: (r as any).author?.full_name || 'Pengurus Cetiya',
      }
    }

    return DEFAULT_POSTS.find((p) => p.slug === slug) || null
  } catch (err) {
    console.error('Error in getPublicPostBySlug:', err)
    return DEFAULT_POSTS.find((p) => p.slug === slug) || null
  }
}

/**
 * 3. Fetch public galleries and photos
 */
export async function getPublicGalleries(limit?: number): Promise<PublicGalleryItem[]> {
  try {
    const supabase = createPublicClient()

    let query = supabase
      .from('galleries')
      .select(`
        id,
        title,
        slug,
        description,
        event_date,
        created_at,
        gallery_images (
          id,
          image_url,
          caption,
          display_order
        )
      `)
      .order('created_at', { ascending: false })

    if (limit && limit > 0) {
      query = query.limit(limit)
    }

    const { data: rows, error } = await query

    if (error || !rows || rows.length === 0) {
      return limit ? DEFAULT_GALLERIES.slice(0, limit) : DEFAULT_GALLERIES
    }

    return rows.map((r: any) => {
      const imgs = (r.gallery_images || []).sort(
        (a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0)
      )
      const preview = imgs.length > 0 ? imgs[0].image_url : '/images/cetiya_hero.jpg'

      return {
        id: r.id,
        title: r.title,
        slug: r.slug,
        description: r.description,
        event_date: r.event_date,
        created_at: r.created_at,
        preview_image: preview,
        images: imgs,
        images_count: imgs.length,
      }
    })
  } catch (err) {
    console.error('Error in getPublicGalleries:', err)
    return limit ? DEFAULT_GALLERIES.slice(0, limit) : DEFAULT_GALLERIES
  }
}

/**
 * 4. Fetch active donation campaigns
 */
export async function getPublicCampaigns(limit?: number): Promise<PublicCampaignItem[]> {
  try {
    const supabase = createPublicClient()

    let query = supabase
      .from('donation_campaigns')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (limit && limit > 0) {
      query = query.limit(limit)
    }

    const { data: rows, error } = await query

    if (error || !rows || rows.length === 0) {
      return limit ? DEFAULT_CAMPAIGNS.slice(0, limit) : DEFAULT_CAMPAIGNS
    }

    return rows.map((r: any) => {
      const target = Number(r.target_amount) || null
      const current = Number(r.current_amount) || 0
      const percent = target ? Math.min(100, Math.round((current / target) * 100)) : 0

      return {
        id: r.id,
        title: r.title,
        slug: r.slug,
        category: 'Program Kebajikan',
        description: r.description,
        image_url: r.image_url || '/images/cetiya_hero.jpg',
        target_amount: target,
        current_amount: current,
        start_date: r.start_date,
        end_date: r.end_date,
        is_active: r.is_active,
        percent,
      }
    })
  } catch (err) {
    console.error('Error in getPublicCampaigns:', err)
    return limit ? DEFAULT_CAMPAIGNS.slice(0, limit) : DEFAULT_CAMPAIGNS
  }
}

/**
 * Fetch a single campaign by slug
 */
export async function getPublicCampaignBySlug(slug: string): Promise<PublicCampaignItem | null> {
  try {
    const supabase = createPublicClient()

    const { data: r, error } = await supabase
      .from('donation_campaigns')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (r) {
      const target = Number(r.target_amount) || null
      const current = Number(r.current_amount) || 0
      const percent = target ? Math.min(100, Math.round((current / target) * 100)) : 0

      return {
        id: r.id,
        title: r.title,
        slug: r.slug,
        category: 'Program Kebajikan',
        description: r.description,
        image_url: r.image_url || '/images/cetiya_hero.jpg',
        target_amount: target,
        current_amount: current,
        start_date: r.start_date,
        end_date: r.end_date,
        is_active: r.is_active,
        percent,
      }
    }

    return DEFAULT_CAMPAIGNS.find((c) => c.slug === slug) || null
  } catch (err) {
    console.error('Error in getPublicCampaignBySlug:', err)
    return DEFAULT_CAMPAIGNS.find((c) => c.slug === slug) || null
  }
}

/**
 * 5. Fetch active payment methods
 */
export async function getPublicPaymentMethods(): Promise<PublicPaymentMethodItem[]> {
  try {
    const supabase = createPublicClient()

    const { data: rows, error } = await supabase
      .from('payment_methods')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error || !rows || rows.length === 0) {
      return DEFAULT_PAYMENTS
    }

    return rows.map((r: any) => ({
      id: r.id,
      bank_name: r.bank_name,
      account_holder: r.account_holder,
      account_number: r.account_number,
      qr_image_url: r.qr_image_url,
      instructions: r.instructions,
      is_active: r.is_active,
      display_order: r.display_order ?? 0,
    }))
  } catch (err) {
    console.error('Error in getPublicPaymentMethods:', err)
    return DEFAULT_PAYMENTS
  }
}

// Helper to check valid UUID
function isValidUUID(str: string | null | undefined): boolean {
  if (!str) return false
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(str)
}

// ==============================================================================
// 6. PUBLIC DONATION CONFIRMATION SUBMISSION (PRD Section 14 & 15)
// ==============================================================================
export async function submitPublicDonationAction(formData: FormData) {
  const isEnabled = await isDonationFeatureEnabled()
  if (!isEnabled) {
    return {
      success: false,
      message: 'Fitur donasi online saat ini sedang ditutup sementara oleh pengurus Cetiya Aryavamsa.',
    }
  }

  const authData = await getCurrentUserWithProfile()
  if (!authData) {
    return {
      success: false,
      message: 'Silakan login terlebih dahulu untuk mengirimkan bukti transfer donasi.',
      requireLogin: true,
    }
  }

  const { user } = authData
  const supabase = await createClient()

  const rawCampaignId = (formData.get('campaign_id') as string) || null
  const rawPaymentMethodId = (formData.get('payment_method_id') as string) || null
  const donorName = (formData.get('donor_name') as string)?.trim()
  const donorPhone = (formData.get('donor_phone') as string)?.trim() || null
  // Enforce logged in user email to prevent email tampering
  const donorEmail = user.email || (formData.get('donor_email') as string)?.trim() || null
  const amountStr = formData.get('amount') as string
  const userNote = (formData.get('user_note') as string)?.trim() || null
  const proofFile = formData.get('proof_file') as File | null

  // Ensure UUID fields are only passed to Postgres if they are valid UUIDs, otherwise null
  const campaignId = isValidUUID(rawCampaignId) ? rawCampaignId : null
  const paymentMethodId = isValidUUID(rawPaymentMethodId) ? rawPaymentMethodId : null

  if (!donorName) {
    return { success: false, message: 'Nama donatur wajib diisi.' }
  }

  const amount = Number(amountStr)
  if (!amount || isNaN(amount) || amount <= 0) {
    return { success: false, message: 'Nominal donasi harus lebih besar dari Rp 0.' }
  }

  if (!proofFile || proofFile.size === 0) {
    return { success: false, message: 'Bukti transfer transfer wajib dilampirkan.' }
  }

  if (proofFile.size > 8 * 1024 * 1024) {
    return { success: false, message: 'Ukuran foto bukti transfer maksimal 8MB.' }
  }

  // Upload proof to private bucket donation-proofs
  let proofPath = ''
  try {
    const fileExt = proofFile.name.split('.').pop() || 'jpg'
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`

    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from('donation-proofs')
      .upload(fileName, proofFile, { contentType: proofFile.type, upsert: false })

    if (uploadErr || !uploadData?.path) {
      console.warn('Storage upload error for proof, falling back to base64:', uploadErr?.message)
      const arrayBuffer = await proofFile.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')
      proofPath = `data:${proofFile.type};base64,${base64}`
    } else {
      proofPath = uploadData.path
    }
  } catch (err: any) {
    return { success: false, message: 'Gagal mengunggah bukti transfer: ' + err?.message }
  }

  const referenceNumber = `DON-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-4)}`

  const { data: created, error } = await supabase
    .from('donations')
    .insert({
      reference_number: referenceNumber,
      user_id: user.id,
      campaign_id: campaignId,
      payment_method_id: paymentMethodId,
      donor_name: donorName,
      donor_email: donorEmail,
      donor_phone: donorPhone,
      amount,
      proof_file_path: proofPath,
      user_note: userNote,
      status: 'PENDING_VERIFICATION',
    })
    .select()
    .single()

  if (error) {
    return { success: false, message: 'Gagal menyimpan pengajuan donasi: ' + error.message }
  }

  // Record audit log
  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'SUBMIT_DONATION',
    resource_type: 'donations',
    resource_id: created.id,
    metadata: {
      reference_number: referenceNumber,
      amount,
      campaign_id: campaignId,
      donor_name: donorName,
    },
  })

  revalidatePath('/dashboard/keuangan')
  revalidatePath('/dashboard/keuangan/verifikasi')
  revalidatePath('/dashboard/donasi')
  revalidatePath('/dashboard')
  revalidatePath('/#program-dana')

  return {
    success: true,
    message: `Pengajuan donasi berhasil dikirim dengan Ref: ${referenceNumber}. Bendahara Cetiya akan segera memverifikasi bukti transfer Anda. Sadhu!`,
    referenceNumber,
  }
}

/**
 * 7. Check if public donation feature is enabled by admin
 */
export async function isDonationFeatureEnabled(): Promise<boolean> {
  try {
    const supabase = createPublicClient()
    const { data, error } = await (supabase as any)
      .from('website_settings')
      .select('value')
      .eq('key', 'feature_donation_enabled')
      .maybeSingle()

    if (error || !data) {
      return true // Default active if not configured
    }

    return String(data.value).toLowerCase() !== 'false'
  } catch (err) {
    return true
  }
}

