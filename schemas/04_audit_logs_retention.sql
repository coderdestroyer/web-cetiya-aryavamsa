-- ==============================================================================
-- CETIYA ARYAVAMSA — MIGRATION 04: AUDIT LOGS AUTO-DROP / RETENTION POLICY
-- Compliant with: PRD Section 24 & System Maintenance Retention (1 Month / 30 Days)
-- ==============================================================================

-- Stored procedure to automatically drop audit logs older than 30 days (1 month)
CREATE OR REPLACE FUNCTION public.clean_expired_audit_logs()
RETURNS integer AS $$
DECLARE
  v_deleted_count integer := 0;
BEGIN
  -- Delete audit logs created more than 30 days ago
  DELETE FROM public.audit_logs
  WHERE created_at < (timezone('utc', now()) - INTERVAL '30 days');

  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execution to authenticated admin and postgres service role
REVOKE EXECUTE ON FUNCTION public.clean_expired_audit_logs() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.clean_expired_audit_logs() TO authenticated, service_role;

-- Index to optimize retention lookups and range deletions by created_at
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
ON public.audit_logs(created_at);
