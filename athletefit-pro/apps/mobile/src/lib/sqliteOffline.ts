import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveCompletedWorkoutExecution } from '@athletefit/database';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@athletefit/database';

const OFFLINE_WORKOUT_QUEUE_KEY = 'athletefit:offline_workout_queue:v1';

export interface QueuedWorkoutExecution {
  clientSessionUuid: string;
  queuedAt: string;
  athleteId: string;
  scheduledWorkoutId?: string | null;
  durationSeconds: number;
  totalTonnageKg: number;
  avgHeartRate: number;
  peakHeartRate: number;
  zone5DurationSeconds: number;
  highSpeedRunningMeters: number;
  athleteFeedback: string;
  sets: Array<{
    exerciseId: string;
    setNumber: number;
    weightKg: number;
    repsCompleted: number;
    rpeRating: number;
  }>;
}

export async function getPendingWorkouts(): Promise<QueuedWorkoutExecution[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_WORKOUT_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function enqueuePendingWorkout(
  payload: Omit<QueuedWorkoutExecution, 'queuedAt'>
): Promise<QueuedWorkoutExecution[]> {
  const existing = await getPendingWorkouts();
  const deduped = existing.filter(
    (item) => item.clientSessionUuid !== payload.clientSessionUuid
  );
  const next: QueuedWorkoutExecution[] = [
    ...deduped,
    { ...payload, queuedAt: new Date().toISOString() },
  ];
  await AsyncStorage.setItem(OFFLINE_WORKOUT_QUEUE_KEY, JSON.stringify(next));
  return next;
}

export async function flushPendingWorkouts(
  supabase: SupabaseClient<Database>
): Promise<{ syncedCount: number; remainingCount: number }> {
  const pending = await getPendingWorkouts();
  if (pending.length === 0) {
    return { syncedCount: 0, remainingCount: 0 };
  }

  const stillPending: QueuedWorkoutExecution[] = [];
  let syncedCount = 0;

  for (const item of pending) {
    try {
      await saveCompletedWorkoutExecution(supabase, {
        athleteId: item.athleteId,
        scheduledWorkoutId: item.scheduledWorkoutId,
        durationSeconds: item.durationSeconds,
        totalTonnageKg: item.totalTonnageKg,
        avgHeartRate: item.avgHeartRate,
        peakHeartRate: item.peakHeartRate,
        zone5DurationSeconds: item.zone5DurationSeconds,
        highSpeedRunningMeters: item.highSpeedRunningMeters,
        athleteFeedback: item.athleteFeedback,
        sets: item.sets,
      });
      syncedCount += 1;
    } catch {
      stillPending.push(item);
    }
  }

  await AsyncStorage.setItem(
    OFFLINE_WORKOUT_QUEUE_KEY,
    JSON.stringify(stillPending)
  );

  return {
    syncedCount,
    remainingCount: stillPending.length,
  };
}

export async function clearPendingWorkouts(): Promise<void> {
  await AsyncStorage.removeItem(OFFLINE_WORKOUT_QUEUE_KEY);
}
