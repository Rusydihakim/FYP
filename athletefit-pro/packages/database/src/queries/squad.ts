import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../database.types';

export type DbClient = SupabaseClient<Database>;

export interface RosterAthleteRow {
  id: string;
  fullName: string;
  email: string;
  jerseyNumber: number;
  unit: 'Forwards' | 'Backs';
  positionTitle: string;
  readinessScore: number | null;
  status: 'cleared' | 'modified' | 'critical';
  wearableStatus: 'live' | 'stale' | 'offline';
  lastHsrMeters: number;
  hrvRmssd: number | null;
  restingHeartRate: number | null;
  contactCleared: boolean;
}

export interface StaffMemberRow {
  userId: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  primarySport: string | null;
  clubTimezone: string | null;
  inviteCode: string;
}

export async function resolveUserOrganizationId(
  supabase: DbClient,
  userId: string
): Promise<string | null> {
  const { data } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', userId)
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  return data?.organization_id ?? null;
}

export async function getCoachOrganizationContext(
  supabase: DbClient,
  userId: string
): Promise<{
  organization: OrganizationSummary | null;
  roster: RosterAthleteRow[];
  staff: StaffMemberRow[];
}> {
  const orgId = await resolveUserOrganizationId(supabase, userId);
  if (!orgId) {
    return { organization: null, roster: [], staff: [] };
  }

  const [{ data: org }, { data: members }, { data: squads }] = await Promise.all([
    supabase
      .from('organizations')
      .select('id, name, slug, primary_sport, club_timezone, invite_code')
      .eq('id', orgId)
      .maybeSingle(),
    supabase
      .from('organization_members')
      .select('user_id, role, is_active')
      .eq('organization_id', orgId)
      .eq('is_active', true),
    supabase.from('squads').select('id').eq('organization_id', orgId),
  ]);

  const memberIds = (members ?? []).map((m) => m.user_id);
  const squadIds = (squads ?? []).map((s) => s.id);

  if (memberIds.length === 0) {
    return {
      organization: org
        ? {
            id: org.id,
            name: org.name,
            slug: org.slug,
            primarySport: org.primary_sport,
            clubTimezone: org.club_timezone,
            inviteCode: org.invite_code,
          }
        : null,
      roster: [],
      staff: [],
    };
  }

  const [
    { data: profiles },
    { data: athleteProfiles },
    { data: squadMembers },
    { data: readinessLogs },
    { data: injuries },
    { data: executions },
    { data: wearables },
  ] = await Promise.all([
    supabase.from('profiles').select('id, full_name, email, role').in('id', memberIds),
    supabase
      .from('athlete_profiles')
      .select('user_id, position_group, primary_position')
      .in('user_id', memberIds),
    squadIds.length > 0
      ? supabase
          .from('squad_members')
          .select('athlete_id, jersey_number, position_title')
          .in('squad_id', squadIds)
      : Promise.resolve({ data: [] as Array<{ athlete_id: string; jersey_number: number | null; position_title: string | null }> }),
    supabase
      .from('daily_readiness_logs')
      .select('athlete_id, log_date, recovery_score, hrv_rmssd, resting_heart_rate, readiness_status')
      .in('athlete_id', memberIds)
      .order('log_date', { ascending: false }),
    supabase
      .from('athlete_injuries')
      .select('athlete_id, contact_cleared, cleared_at')
      .in('athlete_id', memberIds)
      .is('cleared_at', null),
    supabase
      .from('workout_execution_logs')
      .select('athlete_id, high_speed_running_meters, started_at')
      .in('athlete_id', memberIds)
      .order('started_at', { ascending: false }),
    supabase
      .from('wearable_connections')
      .select('user_id, is_active, last_synced_at, consecutive_sync_failures')
      .in('user_id', memberIds),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const athleteProfileMap = new Map((athleteProfiles ?? []).map((ap) => [ap.user_id, ap]));
  const squadMemberMap = new Map((squadMembers ?? []).map((sm) => [sm.athlete_id, sm]));

  const latestReadinessMap = new Map<
    string,
    { recovery_score: number | null; hrv_rmssd: number | null; resting_heart_rate: number | null; readiness_status: string | null }
  >();
  for (const row of readinessLogs ?? []) {
    if (!latestReadinessMap.has(row.athlete_id)) {
      latestReadinessMap.set(row.athlete_id, row);
    }
  }

  const openHoldSet = new Set<string>();
  for (const inj of injuries ?? []) {
    if (inj.contact_cleared === false) {
      openHoldSet.add(inj.athlete_id);
    }
  }

  const latestHsrMap = new Map<string, number>();
  for (const exec of executions ?? []) {
    if (!latestHsrMap.has(exec.athlete_id)) {
      latestHsrMap.set(exec.athlete_id, Number(exec.high_speed_running_meters ?? 0));
    }
  }

  const wearableStatusMap = new Map<string, 'live' | 'stale' | 'offline'>();
  for (const w of wearables ?? []) {
    if (!w.is_active) continue;
    const status = (w.consecutive_sync_failures ?? 0) > 0 ? 'stale' : 'live';
    if (wearableStatusMap.get(w.user_id) !== 'live') {
      wearableStatusMap.set(w.user_id, status);
    }
  }

  const staff: StaffMemberRow[] = [];
  const roster: RosterAthleteRow[] = [];

  for (const mem of members ?? []) {
    const prof = profileMap.get(mem.user_id);
    if (!prof) continue;

    if (mem.role !== 'athlete') {
      staff.push({
        userId: prof.id,
        fullName: prof.full_name,
        email: prof.email,
        role: mem.role,
        isActive: mem.is_active ?? true,
      });
      continue;
    }

    const ap = athleteProfileMap.get(prof.id);
    const sm = squadMemberMap.get(prof.id);
    const readiness = latestReadinessMap.get(prof.id);
    const score = readiness?.recovery_score ?? null;
    const hasHold = openHoldSet.has(prof.id);

    let derivedStatus: 'cleared' | 'modified' | 'critical' = 'cleared';
    if (hasHold || readiness?.readiness_status === 'critical_hold' || (score !== null && score < 50)) {
      derivedStatus = 'critical';
    } else if (readiness?.readiness_status === 'attention' || (score !== null && score < 75)) {
      derivedStatus = 'modified';
    }

    roster.push({
      id: prof.id,
      fullName: prof.full_name,
      email: prof.email,
      jerseyNumber: sm?.jersey_number ?? 0,
      unit: ap?.position_group === 'forwards' ? 'Forwards' : 'Backs',
      positionTitle: sm?.position_title ?? ap?.primary_position ?? 'Squad Athlete',
      readinessScore: score,
      status: derivedStatus,
      wearableStatus: wearableStatusMap.get(prof.id) ?? 'offline',
      lastHsrMeters: latestHsrMap.get(prof.id) ?? 0,
      hrvRmssd: readiness?.hrv_rmssd !== null && readiness?.hrv_rmssd !== undefined ? Number(readiness.hrv_rmssd) : null,
      restingHeartRate: readiness?.resting_heart_rate ?? null,
      contactCleared: !hasHold,
    });
  }

  roster.sort((a, b) => a.jerseyNumber - b.jerseyNumber || a.fullName.localeCompare(b.fullName));

  return {
    organization: org
      ? {
          id: org.id,
          name: org.name,
          slug: org.slug,
          primarySport: org.primary_sport,
          clubTimezone: org.club_timezone,
          inviteCode: org.invite_code,
        }
      : null,
    roster,
    staff,
  };
}

export async function getAthleteFullDetail(supabase: DbClient, athleteId: string) {
  const [
    { data: profile },
    { data: athleteProfile },
    { data: squadMember },
    { data: readinessLogs },
    { data: injuries },
    { data: benchmarks },
    { data: telemetrySamples },
    { data: scheduledWorkouts },
    { data: executionLogs },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', athleteId).maybeSingle(),
    supabase.from('athlete_profiles').select('*').eq('user_id', athleteId).maybeSingle(),
    supabase.from('squad_members').select('*').eq('athlete_id', athleteId).limit(1).maybeSingle(),
    supabase
      .from('daily_readiness_logs')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('log_date', { ascending: false })
      .limit(30),
    supabase
      .from('athlete_injuries')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('reported_at', { ascending: false }),
    supabase
      .from('rugby_benchmarks')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('recorded_date', { ascending: false }),
    supabase
      .from('athlete_telemetry_samples')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('recorded_at', { ascending: false })
      .limit(40),
    supabase
      .from('scheduled_workouts')
      .select('*, workout_templates(title, focus_pillar, microcycle_day, estimated_duration_min)')
      .eq('athlete_id', athleteId)
      .order('scheduled_date', { ascending: false })
      .limit(10),
    supabase
      .from('workout_execution_logs')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('started_at', { ascending: false })
      .limit(10),
  ]);

  return {
    profile,
    athleteProfile,
    squadMember,
    readinessLogs: readinessLogs ?? [],
    injuries: injuries ?? [],
    benchmarks: benchmarks ?? [],
    telemetrySamples: telemetrySamples ?? [],
    scheduledWorkouts: scheduledWorkouts ?? [],
    executionLogs: executionLogs ?? [],
  };
}

export async function toggleAthleteContactClearance(
  supabase: DbClient,
  athleteId: string,
  coachId: string,
  clearForContact: boolean
) {
  if (clearForContact) {
    const { error } = await supabase
      .from('athlete_injuries')
      .update({
        contact_cleared: true,
        rtp_stage: 'Stage 6: Full Match Clearance',
        cleared_at: new Date().toISOString(),
        cleared_by: coachId,
      })
      .eq('athlete_id', athleteId)
      .is('cleared_at', null);
    if (error) throw error;
    return;
  }

  const { data: openInjury } = await supabase
    .from('athlete_injuries')
    .select('id')
    .eq('athlete_id', athleteId)
    .is('cleared_at', null)
    .limit(1)
    .maybeSingle();

  if (openInjury) {
    const { error } = await supabase
      .from('athlete_injuries')
      .update({
        contact_cleared: false,
        rtp_stage: 'Stage 3: Non-Contact Agility',
      })
      .eq('id', openInjury.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('athlete_injuries').insert({
      athlete_id: athleteId,
      injury_name: 'Medical Contact Hold',
      body_part: 'Full Body / Assessment',
      is_concussion: false,
      contact_cleared: false,
      rtp_stage: 'Stage 3: Non-Contact Agility',
      notes: 'Placed on non-contact hold from Coach Portal inspection.',
    });
    if (error) throw error;
  }
}

export async function updateOrganizationSettings(
  supabase: DbClient,
  organizationId: string,
  patch: {
    name?: string;
    primary_sport?: Database['public']['Enums']['sport_code'];
    invite_code?: string;
    club_timezone?: string;
  }
) {
  const { error } = await supabase
    .from('organizations')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', organizationId);
  if (error) throw error;
}
