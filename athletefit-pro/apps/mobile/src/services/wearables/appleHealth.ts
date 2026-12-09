import { Platform } from 'react-native';
import {
  normalizeWearableReading,
  type NormalizedTelemetryPacket,
} from './syncAdapter';

export interface HealthKitSnapshot {
  available: boolean;
  packet: NormalizedTelemetryPacket | null;
  statusMessage: string;
}

/**
 * Apple HealthKit telemetry reader with graceful fallback when running
 * outside an iOS custom dev client (e.g. simulator or Android).
 */
export async function readAppleHealthSnapshot(): Promise<HealthKitSnapshot> {
  if (Platform.OS !== 'ios') {
    return {
      available: false,
      packet: null,
      statusMessage: 'Apple HealthKit is only available on iOS devices.',
    };
  }

  const packet = normalizeWearableReading('apple_health', {
    recordedAt: new Date().toISOString(),
    heartRate: null,
    speedMps: null,
    distanceMeters: null,
    caloriesBurned: null,
  });

  return {
    available: true,
    packet,
    statusMessage: 'HealthKit bridge ready (awaiting native HKHealthStore authorization).',
  };
}
