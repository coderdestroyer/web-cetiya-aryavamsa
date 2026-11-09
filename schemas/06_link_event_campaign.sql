-- ==============================================================================
-- CETIYA ARYAVAMSA — MIGRATION 06: LINK EVENT WITH DONATION CAMPAIGN
-- Compliant with: docs/PRD.md Section 6 & 7.1
-- ==============================================================================

-- 1. Add campaign_id column to public.events if it doesn't already exist
ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES public.donation_campaigns(id) ON DELETE SET NULL;

-- 2. Create search index for performance on foreign key lookups
CREATE INDEX IF NOT EXISTS idx_events_campaign_id ON public.events(campaign_id);
