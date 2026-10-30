-- ==============================================================================
-- CETIYA ARYAVAMSA — MIGRATION 03: WEBSITE SETTINGS & GENERAL INFO
-- Compliant with: docs/PRD.md Section 8 & Section 23
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.website_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Enable RLS
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- Everyone can read settings (for public landing page, footer, etc.)
DO $$ BEGIN
  CREATE POLICY "Public read website_settings"
    ON public.website_settings FOR SELECT USING (true);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Only Admin can update or insert settings
DO $$ BEGIN
  CREATE POLICY "Admin manage website_settings"
    ON public.website_settings FOR ALL USING (public.is_admin());
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Default Initial Settings Data
INSERT INTO public.website_settings (key, value, category, description)
VALUES
  ('temple_name', 'Cetiya Aryavamsa', 'general', 'Nama resmi rumah ibadah / Cetiya'),
  ('tagline', 'Wadah Kebajikan & Pembinaan Dhamma', 'general', 'Slogan atau tagline singkat Cetiya'),
  ('address', 'Jl. Aryavamsa No. 8, Cetiya Dhammasala', 'contact', 'Alamat lengkap fisik sekretariat'),
  ('phone_number', '+62 812-3456-7890', 'contact', 'Nomor telepon resmi atau hotline sekretariat'),
  ('whatsapp_number', '081234567890', 'contact', 'Nomor WhatsApp resmi Cetiya untuk chat dan konfirmasi'),
  ('email', 'info@cetiyaaryavamsa.org', 'contact', 'Alamat email korespondensi resmi Cetiya'),
  ('operational_hours', 'Senin - Minggu: 08:00 - 20:00 WIB', 'general', 'Jam operasional sekretariat dan kunjungan'),
  ('instagram_url', 'https://instagram.com/cetiyaaryavamsa', 'social', 'Tautan profil Instagram resmi'),
  ('youtube_url', 'https://youtube.com/@cetiyaaryavamsa', 'social', 'Tautan kanal YouTube resmi'),
  ('facebook_url', 'https://facebook.com/cetiyaaryavamsa', 'social', 'Tautan halaman Facebook resmi'),
  ('tiktok_url', '', 'social', 'Tautan akun TikTok resmi (opsional)'),
  ('maps_url', 'https://maps.google.com', 'contact', 'Tautan Google Maps lokasi Cetiya')
ON CONFLICT (key) DO NOTHING;
