-- =============================================================================
-- AthleteFit Pro — Reproducible Demo Seed Data
-- Run AFTER 0001_schema.sql and 0002_fix_rls_isolation.sql.
-- Note: Supabase Auth users (auth.users) should be created via the Auth Admin
-- API or Supabase Dashboard with password 'DemoPass123!':
--   - c0000000-0000-0000-0000-000000000001  headcoach@harlequins.com (head_coach)
--   - c0000000-0000-0000-0000-000000000002  physio@harlequins.com    (physio)
--   - d0000000-0000-0000-0000-000000000001  joe.marler@harlequins.com (athlete)
--   - d0000000-0000-0000-0000-000000000002  jack.walker@harlequins.com (athlete)
--   - d0000000-0000-0000-0000-000000000003  marcus.smith@harlequins.com (athlete)
--   - d0000000-0000-0000-0000-000000000004  luke.northmore@harlequins.com (athlete)
-- =============================================================================

-- Organization (Harlequins Demo Club)
INSERT INTO public.organizations (id, name, slug, primary_sport, invite_code)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Harlequins RFC',
  'harlequins-rfc',
  'rugby_union',
  'HARLEQUINS-2026'
)
ON CONFLICT (slug) DO NOTHING;

-- Profiles (linked to auth.users IDs above)
INSERT INTO public.profiles (id, email, full_name, role, preferred_theme)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'headcoach@harlequins.com',      'Mark Evans',        'head_coach', 'dark'),
  ('c0000000-0000-0000-0000-000000000002', 'physio@harlequins.com',         'Dr. Sarah Jenkins', 'physio',     'dark'),
  ('d0000000-0000-0000-0000-000000000001', 'joe.marler@harlequins.com',     'Joe Marler',        'athlete',    'dark'),
  ('d0000000-0000-0000-0000-000000000002', 'jack.walker@harlequins.com',    'Jack Walker',       'athlete',    'dark'),
  ('d0000000-0000-0000-0000-000000000003', 'marcus.smith@harlequins.com',   'Marcus Smith',      'athlete',    'dark'),
  ('d0000000-0000-0000-0000-000000000004', 'luke.northmore@harlequins.com', 'Luke Northmore',    'athlete',    'dark')
ON CONFLICT (id) DO NOTHING;

-- Organization memberships
INSERT INTO public.organization_members (organization_id, user_id, role, is_active)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'head_coach', TRUE),
  ('a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'physio',     TRUE),
  ('a0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'athlete',    TRUE),
  ('a0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000002', 'athlete',    TRUE),
  ('a0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 'athlete',    TRUE),
  ('a0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000004', 'athlete',    TRUE)
ON CONFLICT (organization_id, user_id) DO NOTHING;

-- Sample Squad
INSERT INTO public.squads (id, organization_id, name, unit_type)
VALUES (
  'b0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'First XV',
  'neutral'
)
ON CONFLICT (id) DO NOTHING;

-- Squad members
INSERT INTO public.squad_members (squad_id, athlete_id, jersey_number, position_title, is_active)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 1,  'Loosehead Prop', TRUE),
  ('b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000002', 2,  'Hooker',         TRUE),
  ('b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000003', 10, 'Fly-Half',       TRUE),
  ('b0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000004', 13, 'Outside Centre', TRUE)
ON CONFLICT (squad_id, athlete_id) DO NOTHING;
