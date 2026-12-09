import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@athletefit/database';

export type SupportedWearableProvider =
  | 'mi_health'
  | 'garmin'
  | 'apple_health'
  | 'fitbit';

export interface NormalizedTelemetryPacket {
  provider: SupportedWearableProvider;
  recordedAt: string;
  heartRate: number | null;
  hrZone: number | null;
  speedMps: number | null;
  distanceMeters: number | null;
  caloriesBurned: number | null;
  restingHeartRate?: number | null;
  hrvRmssd?: number | null;
  sleepMinutes?: number | null;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function inferHrZone(heartRate: number | null, maxHr = 195): number | null {
  if (heartRate === null || heartRate <= 0 || maxHr <= 0) return null;
  const pct = heartRate / maxHr;
  if (pct < 0.6) return 1;
  if (pct < 0.7) return 2;
  if (pct < 0.8) return 3;
  if (pct < 0.9) return 4;
  return 5;
}

export function normalizeWearableReading(
  provider: SupportedWearableProvider,
  raw: {
    heartRate?: number | null;
    speedMps?: number | null;
    distanceMeters?: number | null;
    caloriesBurned?: number | null;
    restingHeartRate?: number | null;
    hrvRmssd?: number | null;
    sleepMinutes?: number | null;
    recordedAt?: string;
  }
): NormalizedTelemetryPacket {
  const hr =
    typeof raw.heartRate === 'number' && Number.isFinite(raw.heartRate)
      ? Math.round(clamp(raw.heartRate, 35, 225))
      : null;

  const speed =
    typeof raw.speedMps === 'number' && Number.isFinite(raw.speedMps)
      ? Number(clamp(raw.speedMps, 0, 12.5).toFixed(2))
      : null;

  const dist =
    typeof raw.distanceMeters === 'number' && Number.isFinite(raw.distanceMeters)
      ? Math.max(0, Math.round(raw.distanceMeters))
      : null;

  const kcal =
    typeof raw.caloriesBurned === 'number' && Number.isFinite(raw.caloriesBurned)
      ? Math.max(0, Math.round(raw.caloriesBurned))
      : null;

  return {
    provider,
    recordedAt: raw.recordedAt ?? new Date().toISOString(),
    heartRate: hr,
    hrZone: inferHrZone(hr),
    speedMps: speed,
    distanceMeters: dist,
    caloriesBurned: kcal,
    restingHeartRate: raw.restingHeartRate ?? null,
    hrvRmssd: raw.hrvRmssd ?? null,
    sleepMinutes: raw.sleepMinutes ?? null,
  };
}

export async function syncTelemetryPacketToSupabase(
  supabase: SupabaseClient<Database>,
  athleteId: string,
  packet: NormalizedTelemetryPacket
): Promise<void> {
  const { error } = await supabase.from('athlete_telemetry_samples').insert({
    athlete_id: athleteId,
    provider: packet.provider as Database['public']['Enums']['wearable_provider'],
    recorded_at: packet.recordedAt,
    heart_rate: packet.heartRate,
    hr_zone: packet.hrZone,
    speed_mps: packet.speedMps,
    distance_meters: packet.distanceMeters,
    calories_burned: packet.caloriesBurned,
  });

  if (error) {
    throw error;
  }
}
