-- ==============================================================================
-- CETIYA ARYAVAMSA — INITIAL DATABASE SCHEMA & ROW LEVEL SECURITY (RLS)
-- Version: 1.0 (Phase 2 - Database & Security)
-- Compliant with: docs/PRD.md
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CUSTOM ENUM TYPES
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('USER', 'MUDA_MUDI', 'BENDAHARA', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE content_status AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE donation_status AS ENUM ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'CANCELLED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE financial_type AS ENUM ('PEMASUKAN', 'PENGELUARAN', 'PENYESUAIAN');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 3. PROFILES TABLE (Linked with Supabase auth.users)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  role user_role NOT NULL DEFAULT 'USER',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ==============================================================================
-- 4. HELPER FUNCTIONS FOR SECURITY & ROLE CHECKING
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.get_current_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_bendahara()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('BENDAHARA', 'ADMIN')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_muda_mudi()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('MUDA_MUDI', 'ADMIN')
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Trigger: Automatically create public.profiles when auth.users is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'USER' -- Always default to USER, never allow user to supply own role
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 5. CONTENT TABLES: EVENTS, POSTS, GALLERIES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT,
  description TEXT,
  cover_image_url TEXT,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  time_text TEXT,
  location TEXT NOT NULL DEFAULT 'Dhammasala Cetiya Aryavamsa',
  status content_status NOT NULL DEFAULT 'DRAFT',
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  category TEXT NOT NULL DEFAULT 'BERITA', -- BERITA / PENGUMUMAN
  status content_status NOT NULL DEFAULT 'DRAFT',
  published_at TIMESTAMPTZ,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.galleries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  event_date DATE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_id UUID NOT NULL REFERENCES public.galleries(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ==============================================================================
-- 6. DONATION MODULE: CAMPAIGNS, PAYMENT METHODS, DONATIONS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.donation_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  target_amount NUMERIC(15,2),
  current_amount NUMERIC(15,2) NOT NULL DEFAULT 0.00,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name TEXT NOT NULL,
  account_holder TEXT NOT NULL,
  account_number TEXT NOT NULL,
  qr_image_url TEXT,
  instructions TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES public.donation_campaigns(id) ON DELETE SET NULL,
  payment_method_id UUID REFERENCES public.payment_methods(id) ON DELETE SET NULL,
  donor_name TEXT NOT NULL,
  donor_email TEXT,
  donor_phone TEXT,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  proof_file_path TEXT NOT NULL, -- Stored inside private bucket: donation-proofs
  user_note TEXT,
  status donation_status NOT NULL DEFAULT 'PENDING_VERIFICATION',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.donation_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID NOT NULL REFERENCES public.donations(id) ON DELETE CASCADE,
  previous_status donation_status NOT NULL,
  new_status donation_status NOT NULL,
  verified_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ==============================================================================
-- 7. FINANCE MODULE: CATEGORIES & TRANSACTIONS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.financial_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type financial_type NOT NULL, -- PEMASUKAN or PENGELUARAN
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.financial_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_number TEXT NOT NULL UNIQUE,
  type financial_type NOT NULL,
  category_id UUID REFERENCES public.financial_categories(id) ON DELETE SET NULL,
  amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT NOT NULL,
  proof_file_path TEXT,
  donation_id UUID UNIQUE REFERENCES public.donations(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ==============================================================================
-- 8. AUDIT LOGS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ==============================================================================
-- 9. ATOMIC VERIFICATION STORED PROCEDURE (Prevents Double Verification)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.verify_donation(
  p_donation_id UUID,
  p_new_status donation_status,
  p_notes TEXT,
  p_verifier_id UUID
)
RETURNS JSONB AS $$
DECLARE
  v_current_status donation_status;
  v_campaign_id UUID;
  v_amount NUMERIC(15,2);
  v_donor_name TEXT;
  v_ref_number TEXT;
  v_tx_number TEXT;
  v_category_id UUID;
BEGIN
  -- 1. Check authorization (Must be BENDAHARA or ADMIN)
  IF NOT (public.is_bendahara() OR public.is_admin()) THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Bendahara atau Admin yang dapat memverifikasi donasi.';
  END IF;

  -- 2. Lock donation row FOR UPDATE to prevent race conditions / duplicate approvals
  SELECT status, campaign_id, amount, donor_name, reference_number
  INTO v_current_status, v_campaign_id, v_amount, v_donor_name, v_ref_number
  FROM public.donations
  WHERE id = p_donation_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Donasi dengan ID tersebut tidak ditemukan.';
  END IF;

  IF v_current_status != 'PENDING_VERIFICATION' THEN
    RAISE EXCEPTION 'Donasi sudah diproses sebelumnya dengan status: %', v_current_status;
  END IF;

  -- 3. Update donation status
  UPDATE public.donations
  SET
    status = p_new_status,
    verified_at = timezone('utc', now()),
    verified_by = p_verifier_id,
    updated_at = timezone('utc', now())
  WHERE id = p_donation_id;

  -- 4. Record into donation_verifications
  INSERT INTO public.donation_verifications (
    donation_id, previous_status, new_status, verified_by, notes
  ) VALUES (
    p_donation_id, v_current_status, p_new_status, p_verifier_id, p_notes
  );

  -- 5. If VERIFIED, update campaign total and create financial income entry
  IF p_new_status = 'VERIFIED' THEN
    IF v_campaign_id IS NOT NULL THEN
      UPDATE public.donation_campaigns
      SET current_amount = current_amount + v_amount,
          updated_at = timezone('utc', now())
      WHERE id = v_campaign_id;
    END IF;

    -- Lookup default donation category or create one
    SELECT id INTO v_category_id FROM public.financial_categories
    WHERE type = 'PEMASUKAN' AND name ILIKE '%donasi%' LIMIT 1;

    v_tx_number := 'TX-IN-' || to_char(now(), 'YYYYMMDD') || '-' || substr(p_donation_id::text, 1, 6);

    INSERT INTO public.financial_transactions (
      transaction_number, type, category_id, amount, transaction_date,
      description, donation_id, created_by
    ) VALUES (
      v_tx_number, 'PEMASUKAN', v_category_id, v_amount, CURRENT_DATE,
      'Pemasukan dari donasi ' || v_ref_number || ' (' || v_donor_name || ')',
      p_donation_id, p_verifier_id
    );
  END IF;

  -- 6. Record audit log
  INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
  VALUES (
    p_verifier_id,
    'VERIFY_DONATION_' || p_new_status::text,
    'donations',
    p_donation_id::text,
    jsonb_build_object('ref', v_ref_number, 'amount', v_amount, 'status', p_new_status, 'notes', p_notes)
  );

  RETURN jsonb_build_object('success', true, 'status', p_new_status);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 10.1 PROFILES POLICIES
CREATE POLICY "Public profiles are readable by anyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())); -- Prevent user modifying own role

CREATE POLICY "Admins have full access to profiles"
  ON public.profiles FOR ALL USING (public.is_admin());

-- 10.2 EVENTS POLICIES
CREATE POLICY "Published events are viewable by everyone"
  ON public.events FOR SELECT USING (status = 'PUBLISHED' OR public.is_muda_mudi());

CREATE POLICY "Muda-mudi and Admins can manage events"
  ON public.events FOR ALL USING (public.is_muda_mudi());

-- 10.3 POSTS POLICIES
CREATE POLICY "Published posts are viewable by everyone"
  ON public.posts FOR SELECT USING (status = 'PUBLISHED' OR public.is_muda_mudi());

CREATE POLICY "Muda-mudi and Admins can manage posts"
  ON public.posts FOR ALL USING (public.is_muda_mudi());

-- 10.4 GALLERIES POLICIES
CREATE POLICY "Galleries are viewable by everyone"
  ON public.galleries FOR SELECT USING (true);

CREATE POLICY "Muda-mudi and Admins can manage galleries"
  ON public.galleries FOR ALL USING (public.is_muda_mudi());

CREATE POLICY "Gallery images are viewable by everyone"
  ON public.gallery_images FOR SELECT USING (true);

CREATE POLICY "Muda-mudi and Admins can manage gallery images"
  ON public.gallery_images FOR ALL USING (public.is_muda_mudi());

-- 10.5 DONATION CAMPAIGNS & PAYMENT METHODS POLICIES
CREATE POLICY "Active campaigns viewable by everyone"
  ON public.donation_campaigns FOR SELECT USING (is_active = true OR public.is_bendahara() OR public.is_admin());

CREATE POLICY "Admins can manage campaigns"
  ON public.donation_campaigns FOR ALL USING (public.is_admin());

CREATE POLICY "Active payment methods viewable by everyone"
  ON public.payment_methods FOR SELECT USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage payment methods"
  ON public.payment_methods FOR ALL USING (public.is_admin());

-- 10.6 DONATIONS POLICIES
CREATE POLICY "Users can view only their own donations"
  ON public.donations FOR SELECT USING (
    auth.uid() = user_id OR public.is_bendahara() OR public.is_admin()
  );

CREATE POLICY "Authenticated users can submit donations"
  ON public.donations FOR INSERT WITH CHECK (
    auth.uid() = user_id AND status = 'PENDING_VERIFICATION'
  );

CREATE POLICY "Bendahara and Admin can update donations"
  ON public.donations FOR UPDATE USING (
    public.is_bendahara() OR public.is_admin()
  );

-- 10.7 DONATION VERIFICATIONS POLICIES
CREATE POLICY "Bendahara and Admin can view verification logs"
  ON public.donation_verifications FOR SELECT USING (
    public.is_bendahara() OR public.is_admin()
  );

CREATE POLICY "Bendahara and Admin can insert verifications"
  ON public.donation_verifications FOR INSERT WITH CHECK (
    public.is_bendahara() OR public.is_admin()
  );

-- 10.8 FINANCE MODULE POLICIES
CREATE POLICY "Bendahara and Admin can view finance categories"
  ON public.financial_categories FOR SELECT USING (
    public.is_bendahara() OR public.is_admin()
  );

CREATE POLICY "Bendahara and Admin can manage finance categories"
  ON public.financial_categories FOR ALL USING (
    public.is_bendahara() OR public.is_admin()
  );

CREATE POLICY "Bendahara and Admin can view financial transactions"
  ON public.financial_transactions FOR SELECT USING (
    public.is_bendahara() OR public.is_admin()
  );

CREATE POLICY "Bendahara and Admin can insert financial transactions"
  ON public.financial_transactions FOR INSERT WITH CHECK (
    public.is_bendahara() OR public.is_admin()
  );

-- 10.9 AUDIT LOGS POLICIES
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT USING (public.is_admin());

CREATE POLICY "Authorized system actions can insert audit logs"
  ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ==============================================================================
-- 11. SUPABASE STORAGE BUCKETS CONFIGURATION
-- ==============================================================================
-- Insert Storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('donation-proofs', 'donation-proofs', false),
  ('content-media', 'content-media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: donation-proofs (PRIVATE)
CREATE POLICY "Users can upload their own donation proof"
  ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'donation-proofs' AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users, Bendahara and Admin can view donation proof"
  ON storage.objects FOR SELECT USING (
    bucket_id = 'donation-proofs' AND (
      auth.uid()::text = (storage.foldername(name))[1] OR
      public.is_bendahara() OR
      public.is_admin()
    )
  );

-- Storage policies: content-media (PUBLIC READ, MUDA-MUDI/ADMIN WRITE)
CREATE POLICY "Public can view content media"
  ON storage.objects FOR SELECT USING (bucket_id = 'content-media');

CREATE POLICY "Muda-mudi and Admin can upload content media"
  ON storage.objects FOR INSERT WITH CHECK (
    bucket_id = 'content-media' AND (public.is_muda_mudi() OR public.is_admin())
  );

CREATE POLICY "Muda-mudi and Admin can update/delete content media"
  ON storage.objects FOR ALL USING (
    bucket_id = 'content-media' AND (public.is_muda_mudi() OR public.is_admin())
  );
