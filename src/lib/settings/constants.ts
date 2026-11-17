export interface WebsiteSettingItem {
  key: string
  value: string
  category: 'general' | 'contact' | 'social'
  description?: string
  updated_at?: string
}

export const DEFAULT_WEBSITE_SETTINGS: Record<string, WebsiteSettingItem> = {
  temple_name: {
    key: 'temple_name',
    value: 'Cetiya Aryavamsa',
    category: 'general',
    description: 'Nama resmi rumah ibadah / Cetiya',
  },
  tagline: {
    key: 'tagline',
    value: 'Wadah Kebajikan & Pembinaan Dhamma',
    category: 'general',
    description: 'Slogan atau tagline singkat Cetiya',
  },
  address: {
    key: 'address',
    value: 'Jl. Aryavamsa No. 8, Cetiya Dhammasala',
    category: 'contact',
    description: 'Alamat lengkap fisik sekretariat',
  },
  phone_number: {
    key: 'phone_number',
    value: '+62 812-3456-7890',
    category: 'contact',
    description: 'Nomor telepon resmi atau hotline sekretariat',
  },
  whatsapp_number: {
    key: 'whatsapp_number',
    value: '082119996098',
    category: 'contact',
    description: 'Nomor WhatsApp resmi Cetiya untuk chat dan konfirmasi',
  },
  email: {
    key: 'email',
    value: 'info@cetiyaaryavamsa.org',
    category: 'contact',
    description: 'Alamat email korespondensi resmi Cetiya',
  },
  operational_hours: {
    key: 'operational_hours',
    value: 'Senin - Minggu: 08:00 - 20:00 WIB',
    category: 'general',
    description: 'Jam operasional sekretariat dan kunjungan',
  },
  instagram_url: {
    key: 'instagram_url',
    value: 'https://instagram.com/cetiyaaryavamsa',
    category: 'social',
    description: 'Tautan profil Instagram resmi',
  },
  youtube_url: {
    key: 'youtube_url',
    value: 'https://youtube.com/@cetiyaaryavamsa',
    category: 'social',
    description: 'Tautan kanal YouTube resmi',
  },
  facebook_url: {
    key: 'facebook_url',
    value: 'https://facebook.com/cetiyaaryavamsa',
    category: 'social',
    description: 'Tautan halaman Facebook resmi',
  },
  tiktok_url: {
    key: 'tiktok_url',
    value: '',
    category: 'social',
    description: 'Tautan akun TikTok resmi (opsional)',
  },
  maps_url: {
    key: 'maps_url',
    value: 'https://maps.google.com',
    category: 'contact',
    description: 'Tautan Google Maps lokasi Cetiya',
  },
  feature_donation_enabled: {
    key: 'feature_donation_enabled',
    value: 'true',
    category: 'general',
    description: 'Status aktif/nonaktif fitur dan halaman donasi online publik (true/false)',
  },
}
