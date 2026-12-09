import {
  normalizeWearableReading,
  type NormalizedTelemetryPacket,
  type SupportedWearableProvider,
} from './syncAdapter';

export interface CloudWearableBridgeResult {
  provider: SupportedWearableProvider;
  connected: boolean;
  packet: NormalizedTelemetryPacket;
  statusMessage: string;
}

/**
 * Unified adapter for cloud/companion wearable APIs:
 * Mi Health API, Garmin Connect IQ, and Fitbit Web API.
 */
export async function fetchWearableBridgeSnapshot(
  provider: Exclude<SupportedWearableProvider, 'apple_health'>,
  sample?: {
    heartRate?: number | null;
    speedMps?: number | null;
    distanceMeters?: number | null;
    caloriesBurned?: number | null;
    restingHeartRate?: number | null;
    hrvRmssd?: number | null;
    sleepMinutes?: number | null;
  }
): Promise<CloudWearableBridgeResult> {
  const packet = normalizeWearableReading(provider, sample ?? {});
  const labels: Record<typeof provider, string> = {
    mi_health: 'Mi Health API',
    garmin: 'Garmin Connect IQ',
    fitbit: 'Fitbit Web API',
  };

  return {
    provider,
    connected: true,
    packet,
    statusMessage: `${labels[provider]} telemetry packet normalized.`,
  };
}
