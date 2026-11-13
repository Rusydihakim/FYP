import type { Database } from '../database.types';
import type { DbClient } from './squad';
import { resolveUserOrganizationId } from './squad';

export async function getAthleteAnalyticsData(supabase: DbClient, athleteId: string) {
  const [
    { data: benchmarks },
    { data: executions },
    { data: readinessLogs },
    { data: wearables },
    { data: auditLogs },
  ] = await Promise.all([
    supabase
      .from('rugby_benchmarks')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('recorded_date', { ascending: false }),
    supabase
      .from('workout_execution_logs')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('started_at', { ascending: false })
      .limit(30),
    supabase
      .from('daily_readiness_logs')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('log_date', { ascending: false })
      .limit(30),
    supabase.from('wearable_connections').select('*').eq('user_id', athleteId),
    supabase
      .from('api_sync_audit_logs')
      .select('*')
      .eq('user_id', athleteId)
      .order('sync_completed_at', { ascending: false })
      .limit(10),
  ]);

  return {
    benchmarks: benchmarks ?? [],
    executions: executions ?? [],
    readinessLogs: readinessLogs ?? [],
    wearables: wearables ?? [],
    auditLogs: auditLogs ?? [],
  };
}

export async function getSquadTelemetryOverview(supabase: DbClient, userId: string) {
  const orgId = await resolveUserOrganizationId(supabase, userId);
  if (!orgId) {
    return {
      forwardsAvgHsr: 0,
      backsAvgHsr: 0,
      forwardsSeries: [] as number[],
      backsSeries: [] as number[],
      wearables: [],
      auditLogs: [],
    };
  }

  const { data: members } = await supabase
    .from('organization_members')
    .select('user_id')
    .eq('organization_id', orgId)
    .eq('is_active', true);

  const memberIds = (members ?? []).map((m) => m.user_id);
  if (memberIds.length === 0) {
    return {
      forwardsAvgHsr: 0,
      backsAvgHsr: 0,
      forwardsSeries: [] as number[],
      backsSeries: [] as number[],
      wearables: [],
      auditLogs: [],
    };
  }

  const [{ data: athleteProfiles }, { data: executions }, { data: wearables }, { data: auditLogs }] =
    await Promise.all([
      supabase
        .from('athlete_profiles')
        .select('user_id, position_group')
        .in('user_id', memberIds),
      supabase
        .from('workout_execution_logs')
        .select('athlete_id, high_speed_running_meters, avg_heart_rate, started_at')
        .in('athlete_id', memberIds)
        .order('started_at', { ascending: true }),
      supabase.from('wearable_connections').select('*').in('user_id', memberIds),
      supabase
        .from('api_sync_audit_logs')
        .select('*')
        .in('user_id', memberIds)
        .order('sync_completed_at', { ascending: false })
        .limit(20),
    ]);

  const unitMap = new Map((athleteProfiles ?? []).map((a) => [a.user_id, a.position_group]));
  const forwardsSeries: number[] = [];
  const backsSeries: number[] = [];

  for (const ex of executions ?? []) {
    const hsr = Number(ex.high_speed_running_meters ?? 0);
    if (unitMap.get(ex.athlete_id) === 'forwards') {
      forwardsSeries.push(hsr);
    } else {
      backsSeries.push(hsr);
    }
  }

  const avg = (arr: number[]) =>
    arr.length > 0 ? Math.round(arr.reduce((sum, v) => sum + v, 0) / arr.length) : 0;

  return {
    forwardsAvgHsr: avg(forwardsSeries),
    backsAvgHsr: avg(backsSeries),
    forwardsSeries,
    backsSeries,
    wearables: wearables ?? [],
    auditLogs: auditLogs ?? [],
  };
}

export async function toggleWearableConnection(
  supabase: DbClient,
  userId: string,
  provider: Database['public']['Enums']['wearable_provider'],
  isActive: boolean
) {
  const now = new Date().toISOString();
  const { error } = await supabase.from('wearable_connections').upsert(
    {
      user_id: userId,
      provider,
      access_token: `${provider}_device_token`,
      is_active: isActive,
      last_synced_at: now,
      consecutive_sync_failures: 0,
      updated_at: now,
    },
    { onConflict: 'user_id,provider' }
  );
  if (error) throw error;
}

export async function triggerWearableSyncAudit(
  supabase: DbClient,
  userId: string,
  provider: Database['public']['Enums']['wearable_provider'] = 'apple_health'
) {
  const completed = new Date();
  const started = new Date(completed.getTime() - 280);

  await supabase
    .from('wearable_connections')
    .update({ last_synced_at: completed.toISOString(), consecutive_sync_failures: 0 })
    .eq('user_id', userId)
    .eq('is_active', true);

  const { error } = await supabase.from('api_sync_audit_logs').insert({
    user_id: userId,
    provider,
    sync_started_at: started.toISOString(),
    sync_completed_at: completed.toISOString(),
    latency_ms: 280,
    samples_count: 64,
    is_success: true,
  });
  if (error) throw error;
}
