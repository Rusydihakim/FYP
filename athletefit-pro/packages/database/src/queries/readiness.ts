import type { Database } from '../database.types';
import type { DbClient } from './squad';

export async function getAthleteDashboardData(supabase: DbClient, athleteId: string) {
  const [{ data: profile }, { data: athleteProfile }, { data: membership }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', athleteId).maybeSingle(),
    supabase.from('athlete_profiles').select('*').eq('user_id', athleteId).maybeSingle(),
    supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', athleteId)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle(),
  ]);

  const orgId = membership?.organization_id ?? null;

  const [
    { data: organization },
    { data: readinessLogs },
    { data: openInjuries },
    { data: scheduledWorkouts },
    { data: workoutTemplates },
    { data: telemetrySamples },
    { data: wearableConnections },
    completedCountRes,
    { data: thread },
  ] = await Promise.all([
    orgId
      ? supabase.from('organizations').select('*').eq('id', orgId).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from('daily_readiness_logs')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('log_date', { ascending: false })
      .limit(14),
    supabase
      .from('athlete_injuries')
      .select('*')
      .eq('athlete_id', athleteId)
      .is('cleared_at', null),
    supabase
      .from('scheduled_workouts')
      .select(
        '*, workout_templates(*, workout_template_exercises(*, exercise_catalog(*)))'
      )
      .eq('athlete_id', athleteId)
      .order('scheduled_date', { ascending: true })
      .limit(7),
    orgId
      ? supabase
          .from('training_programs')
          .select('id, workout_templates(*, workout_template_exercises(*, exercise_catalog(*)))')
          .eq('organization_id', orgId)
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from('athlete_telemetry_samples')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('recorded_at', { ascending: false })
      .limit(16),
    supabase.from('wearable_connections').select('*').eq('user_id', athleteId),
    supabase
      .from('workout_execution_logs')
      .select('id', { count: 'exact', head: true })
      .eq('athlete_id', athleteId),
    supabase
      .from('chat_threads')
      .select('id, coach_id')
      .eq('athlete_id', athleteId)
      .order('last_message_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  let latestCoachNote: { text: string; coachName: string } | null = null;
  if (thread) {
    const [{ data: msg }, { data: coachProf }] = await Promise.all([
      supabase
        .from('chat_messages')
        .select('message_text, created_at')
        .eq('thread_id', thread.id)
        .eq('sender_id', thread.coach_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from('profiles').select('full_name').eq('id', thread.coach_id).maybeSingle(),
    ]);
    if (msg) {
      latestCoachNote = {
        text: msg.message_text,
        coachName: coachProf?.full_name ?? 'Coach',
      };
    }
  }

  return {
    profile,
    athleteProfile,
    organization,
    readinessLogs: readinessLogs ?? [],
    openInjuries: openInjuries ?? [],
    scheduledWorkouts: scheduledWorkouts ?? [],
    programTemplates: workoutTemplates?.workout_templates ?? [],
    telemetrySamples: telemetrySamples ?? [],
    wearableConnections: wearableConnections ?? [],
    completedWorkoutCount: completedCountRes.count ?? 0,
    latestCoachNote,
  };
}

export async function verifyClubInviteCode(supabase: DbClient, inviteCode: string) {
  const code = inviteCode.trim().toUpperCase();
  if (!code) return null;

  const { data: org } = await supabase
    .from('organizations')
    .select('id, name, invite_code')
    .eq('invite_code', code)
    .maybeSingle();

  if (!org) return null;

  const { data: coachMember } = await supabase
    .from('organization_members')
    .select('user_id, role')
    .eq('organization_id', org.id)
    .in('role', ['head_coach', 'coach', 'physio'])
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  let coachName = 'Club Coaching Staff';
  if (coachMember) {
    const { data: coachProf } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', coachMember.user_id)
      .maybeSingle();
    if (coachProf?.full_name) coachName = coachProf.full_name;
  }

  return {
    organizationId: org.id,
    organizationName: org.name,
    inviteCode: org.invite_code,
    coachName,
  };
}

export async function upsertAthleteOnboarding(
  supabase: DbClient,
  input: {
    userId: string;
    sex: Database['public']['Enums']['biological_sex'];
    age: number;
    heightCm: number;
    weightKg: number;
    sportId: Database['public']['Enums']['sport_code'];
    positionGroup: Database['public']['Enums']['positional_unit'];
    primaryPosition: string;
    playingTier: Database['public']['Enums']['training_level'];
    equipmentAccess: string[];
    matchDayDefault: string;
    weeklyFrequency: number;
    inviteCode?: string;
  }
) {
  const birthYear = new Date().getFullYear() - input.age;
  const birthDate = `${birthYear}-01-15`;

  const { error: apErr } = await supabase.from('athlete_profiles').upsert(
    {
      user_id: input.userId,
      birth_date: birthDate,
      sex: input.sex,
      height_cm: input.heightCm,
      weight_kg: input.weightKg,
      sport_id: input.sportId,
      position_group: input.positionGroup,
      primary_position: input.primaryPosition,
      playing_tier: input.playingTier,
      equipment_access: input.equipmentAccess,
      match_day_default: input.matchDayDefault,
      weekly_frequency: input.weeklyFrequency,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (apErr) throw apErr;

  if (input.inviteCode) {
    const club = await verifyClubInviteCode(supabase, input.inviteCode);
    if (club) {
      await supabase.from('organization_members').upsert(
        {
          organization_id: club.organizationId,
          user_id: input.userId,
          role: 'athlete',
          is_active: true,
        },
        { onConflict: 'organization_id,user_id' }
      );
    }
  }
}

export async function updatePreferredTheme(
  supabase: DbClient,
  userId: string,
  theme: 'dark' | 'light'
) {
  const { error } = await supabase
    .from('profiles')
    .update({ preferred_theme: theme, updated_at: new Date().toISOString() })
    .eq('id', userId);
  if (error) throw error;
}
