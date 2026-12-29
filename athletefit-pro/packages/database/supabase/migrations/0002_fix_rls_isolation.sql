-- =============================================================================
-- Migration 0002: Fix RLS Athlete Data Isolation
-- Ensures athletes can only access their own readiness & injury records,
-- while staff (coach, head_coach, physio, admin) can view athletes in the
-- same organization.
-- =============================================================================

-- 1. Enable RLS on both tables
ALTER TABLE public.daily_readiness_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_injuries ENABLE ROW LEVEL SECURITY;

-- 2. Drop all existing policies on these two tables (removes any overly broad policy)
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('daily_readiness_logs', 'athlete_injuries')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, pol.tablename);
  END LOOP;
END $$;

-- 3. daily_readiness_logs: athletes manage only their own rows
CREATE POLICY athlete_readiness_self
  ON public.daily_readiness_logs
  FOR ALL
  TO authenticated
  USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

-- 4. daily_readiness_logs: staff can read readiness logs for athletes in same org
CREATE POLICY staff_read_org_readiness
  ON public.daily_readiness_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.organization_members staff_mem
      JOIN public.organization_members ath_mem
        ON staff_mem.organization_id = ath_mem.organization_id
      WHERE staff_mem.user_id = auth.uid()
        AND ath_mem.user_id = daily_readiness_logs.athlete_id
        AND staff_mem.role IN ('coach', 'head_coach', 'physio', 'admin')
        AND staff_mem.is_active = TRUE
        AND ath_mem.is_active = TRUE
    )
  );

-- 5. athlete_injuries: athletes can only read their own injury rows
CREATE POLICY athlete_injuries_self_select
  ON public.athlete_injuries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = athlete_id);

-- 6. athlete_injuries: staff can read and manage injuries for athletes in same org
CREATE POLICY staff_manage_org_injuries
  ON public.athlete_injuries
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.organization_members staff_mem
      JOIN public.organization_members ath_mem
        ON staff_mem.organization_id = ath_mem.organization_id
      WHERE staff_mem.user_id = auth.uid()
        AND ath_mem.user_id = athlete_injuries.athlete_id
        AND staff_mem.role IN ('coach', 'head_coach', 'physio', 'admin')
        AND staff_mem.is_active = TRUE
        AND ath_mem.is_active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.organization_members staff_mem
      JOIN public.organization_members ath_mem
        ON staff_mem.organization_id = ath_mem.organization_id
      WHERE staff_mem.user_id = auth.uid()
        AND ath_mem.user_id = athlete_injuries.athlete_id
        AND staff_mem.role IN ('coach', 'head_coach', 'physio', 'admin')
        AND staff_mem.is_active = TRUE
        AND ath_mem.is_active = TRUE
    )
  );
