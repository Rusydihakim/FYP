import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import {
  getAthleteWorkoutSessionData,
  saveCompletedWorkoutExecution,
} from '@athletefit/database';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../../components/AppPrimitives';
import { PulseWaveGraphic } from '../../components/TelemetryVisuals';
import { CompletedSessionMetrics } from '../../types/navigation';

interface ActiveWorkoutScreenProps {
  userId: string;
  onBack: () => void;
  onFinishSession: (summary: CompletedSessionMetrics) => void;
}

type SessionData = Awaited<ReturnType<typeof getAthleteWorkoutSessionData>>;

interface LoggedSet {
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  rpe: number;
}

export function ActiveWorkoutScreen({
  userId,
  onBack,
  onFinishSession,
}: ActiveWorkoutScreenProps) {
  const { colors } = useTheme();
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [paused, setPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [heartRate, setHeartRate] = useState(128);
  const [peakHeartRate, setPeakHeartRate] = useState(128);
  const [hsrMeters, setHsrMeters] = useState(0);

  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [loadKg, setLoadKg] = useState(80);
  const [reps, setReps] = useState(5);
  const [completedSets, setCompletedSets] = useState<LoggedSet[]>([]);

  const [sprintCountdown, setSprintCountdown] = useState(60);
  const [sprintRunning, setSprintRunning] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await getAthleteWorkoutSessionData(supabase, userId);
        if (!active) return;
        setSession(res);
        const firstEx = res.exercises[0];
        if (firstEx) {
          const parsedReps = parseInt(firstEx.target_reps, 10);
          if (!Number.isNaN(parsedReps) && parsedReps > 0) setReps(parsedReps);
        }
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load scheduled session.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (paused || loading) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [paused, loading]);

  useEffect(() => {
    if (!sprintRunning || sprintCountdown <= 0) return;
    const timer = setInterval(() => {
      setSprintCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [sprintRunning, sprintCountdown]);

  const exercises = session?.exercises ?? [];
  const currentExercise = exercises[exerciseIdx] ?? null;
  const nextExercise = exercises[exerciseIdx + 1] ?? null;
  const targetSets = currentExercise?.target_sets ?? 4;
  const setsForCurrent = completedSets.filter(
    (s) => s.exerciseId === (currentExercise?.exercise_id ?? 'free')
  );

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSelectExercise = (idx: number) => {
    setExerciseIdx(idx);
    const ex = exercises[idx];
    if (ex) {
      const parsedReps = parseInt(ex.target_reps, 10);
      if (!Number.isNaN(parsedReps) && parsedReps > 0) setReps(parsedReps);
    }
  };

  const handleLogSet = () => {
    if (!currentExercise) return;
    if (setsForCurrent.length >= targetSets) return;
    const exName = currentExercise.exercise_catalog?.name ?? 'Exercise';
    const nextBpm = Math.min(192, heartRate + 6);
    setHeartRate(nextBpm);
    setPeakHeartRate((p) => Math.max(p, nextBpm));
    setCompletedSets((prev) => [
      ...prev,
      {
        exerciseId: currentExercise.exercise_id,
        exerciseName: exName,
        setNumber: setsForCurrent.length + 1,
        weightKg: loadKg,
        reps,
        rpe: Math.round(currentExercise.target_rpe ?? 8),
      },
    ]);
  };

  const handleEndSession = async () => {
    setSaving(true);
    setErrorMsg(null);
    const loggedTonnage = completedSets.reduce(
      (sum, s) => sum + s.weightKg * s.reps,
      0
    );
    const totalSecs = Math.max(1, elapsedSeconds);
    const zone5Secs = heartRate >= 165 ? Math.round(totalSecs * 0.2) : 0;

    try {
      const saved = await saveCompletedWorkoutExecution(supabase, {
        athleteId: userId,
        scheduledWorkoutId: session?.scheduledWorkoutId ?? null,
        durationSeconds: totalSecs,
        totalTonnageKg: loggedTonnage,
        avgHeartRate: heartRate,
        peakHeartRate,
        zone5DurationSeconds: zone5Secs,
        highSpeedRunningMeters: hsrMeters,
        athleteFeedback: '',
        sets: completedSets.map((s) => ({
          exerciseId: s.exerciseId,
          setNumber: s.setNumber,
          weightKg: s.weightKg,
          repsCompleted: s.reps,
          rpeRating: s.rpe,
        })),
      });

      const z5Mins = Math.floor(zone5Secs / 60);
      const z5Rem = zone5Secs % 60;

      onFinishSession({
        executionLogId: saved.id,
        durationLabel: `${formatTimer(totalSecs)} Recorded`,
        tonnageKg: loggedTonnage,
        tonnageDeltaKg: 0,
        sprintAvgSec: null,
        highSpeedMeters: hsrMeters,
        peakHr: peakHeartRate,
        zone5Label: `${z5Mins}:${String(z5Rem).padStart(2, '0')} min`,
        collisionReadinessDelta: 'Synced to DB',
        rpe: 8,
        coachNotes: '',
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save workout session.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
        <StackHeader title="Live Workout Logger" onBack={onBack} />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.accentPrimary} />
          <Text style={[styles.mutedMsg, { color: colors.textMuted }]}>
            Loading assigned training block...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title={session?.title ?? 'Live Workout Logger'}
        subtitle={
          session?.microcycleDay
            ? `SESSION ACTIVE • ${session.microcycleDay}`
            : 'SESSION ACTIVE'
        }
        onBack={onBack}
        rightSlot={
          <TouchableOpacity
            onPress={() => setPaused((p) => !p)}
            style={[
              styles.pausePill,
              {
                backgroundColor: paused ? colors.accentPrimary : colors.bgSurface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text
              style={[
                styles.pauseText,
                { color: paused ? colors.textOnAccent : colors.textPrimary },
              ]}
            >
              {paused ? 'RESUME' : 'PAUSE'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: colors.dangerBg, borderColor: colors.statusDanger },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>
              {errorMsg}
            </Text>
          </View>
        ) : null}

        <GradientCard highlightBorder style={styles.biometricHero}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={[styles.overline, { color: colors.textMuted }]}>
                SESSION TELEMETRY
              </Text>
              <View style={styles.bpmLine}>
                <Text style={[styles.bpmHuge, { color: colors.textPrimary }]}>
                  {heartRate}
                </Text>
                <Text style={[styles.bpmUnit, { color: colors.accentPrimary }]}>BPM</Text>
              </View>
            </View>
            <View style={styles.heroRight}>
              <BadgePill
                label={heartRate >= 165 ? 'Zone 5 Peak' : 'Active Effort'}
                tone={heartRate >= 165 ? 'danger' : 'connected'}
                dot
              />
              <Text style={[styles.timerText, { color: colors.textPrimary }]}>
                {formatTimer(elapsedSeconds)} • Peak {peakHeartRate} bpm
              </Text>
            </View>
          </View>
          <PulseWaveGraphic
            accentColor={heartRate >= 165 ? colors.zone5 : colors.accentPrimary}
          />
          <View style={styles.hrAdjustRow}>
            <TouchableOpacity
              onPress={() => setHeartRate((h) => Math.max(85, h - 5))}
              style={[styles.ctrlBtn, { backgroundColor: colors.bgInner }]}
            >
              <Text style={[styles.ctrlText, { color: colors.textPrimary }]}>HR −5</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                const next = Math.min(205, heartRate + 5);
                setHeartRate(next);
                setPeakHeartRate((p) => Math.max(p, next));
              }}
              style={[styles.ctrlBtn, { backgroundColor: colors.bgInner }]}
            >
              <Text style={[styles.ctrlText, { color: colors.textPrimary }]}>HR +5</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setHsrMeters((m) => m + 50)}
              style={[styles.ctrlBtn, { backgroundColor: colors.bgInner }]}
            >
              <Text style={[styles.ctrlText, { color: colors.accentPrimary }]}>
                +50m HSR ({hsrMeters}m)
              </Text>
            </TouchableOpacity>
          </View>
        </GradientCard>

        {exercises.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.exTabsRow}
          >
            {exercises.map((ex, idx) => {
              const active = idx === exerciseIdx;
              return (
                <TouchableOpacity
                  key={`${ex.exercise_id}-${idx}`}
                  onPress={() => handleSelectExercise(idx)}
                  style={[
                    styles.exTab,
                    {
                      backgroundColor: active
                        ? colors.accentPrimary
                        : colors.bgSurface,
                      borderColor: active
                        ? colors.accentPrimary
                        : colors.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.exTabText,
                      { color: active ? colors.textOnAccent : colors.textPrimary },
                    ]}
                  >
                    {idx + 1}. {ex.exercise_catalog?.name ?? 'Exercise'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : null}

        {currentExercise ? (
          <GradientCard style={styles.exerciseCard}>
            <View style={styles.rowBetween}>
              <BadgePill
                label={`SET ${Math.min(targetSets, setsForCurrent.length + 1)} OF ${targetSets}`}
                tone="lime"
              />
              {currentExercise.pct_one_rep_max != null ? (
                <Text style={[styles.oneRmTag, { color: colors.accentSecondary }]}>
                  {currentExercise.pct_one_rep_max}% 1RM
                </Text>
              ) : null}
            </View>

            <Text style={[styles.exerciseTitle, { color: colors.textPrimary }]}>
              {currentExercise.exercise_catalog?.name ?? 'Prescribed Lift'}
            </Text>
            <Text style={[styles.exerciseTarget, { color: colors.textMuted }]}>
              Target: {currentExercise.target_sets} sets × {currentExercise.target_reps} reps
              {currentExercise.target_rpe != null
                ? ` @ RPE ${currentExercise.target_rpe}`
                : ''}
            </Text>

            <View style={styles.steppersRow}>
              <View
                style={[
                  styles.stepperBox,
                  { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.stepperLabel, { color: colors.textMuted }]}>
                  LOAD WEIGHT
                </Text>
                <Text style={[styles.stepperValue, { color: colors.textPrimary }]}>
                  {loadKg} kg
                </Text>
                <View style={styles.stepperControls}>
                  <TouchableOpacity
                    onPress={() => setLoadKg((k) => Math.max(0, k - 2.5))}
                    style={[styles.ctrlBtn, { backgroundColor: colors.bgSurface }]}
                  >
                    <Text style={[styles.ctrlText, { color: colors.textPrimary }]}>−2.5</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setLoadKg((k) => Math.min(300, k + 2.5))}
                    style={[styles.ctrlBtn, { backgroundColor: colors.accentPrimary }]}
                  >
                    <Text style={[styles.ctrlText, { color: colors.textOnAccent }]}>+2.5</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View
                style={[
                  styles.stepperBox,
                  { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.stepperLabel, { color: colors.textMuted }]}>REPS</Text>
                <Text style={[styles.stepperValue, { color: colors.textPrimary }]}>
                  {reps} reps
                </Text>
                <View style={styles.stepperControls}>
                  <TouchableOpacity
                    onPress={() => setReps((r) => Math.max(1, r - 1))}
                    style={[styles.ctrlBtn, { backgroundColor: colors.bgSurface }]}
                  >
                    <Text style={[styles.ctrlText, { color: colors.textPrimary }]}>−1</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setReps((r) => Math.min(30, r + 1))}
                    style={[styles.ctrlBtn, { backgroundColor: colors.accentPrimary }]}
                  >
                    <Text style={[styles.ctrlText, { color: colors.textOnAccent }]}>+1</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.completedList}>
              {setsForCurrent.map((s) => (
                <View
                  key={`${s.exerciseId}-${s.setNumber}`}
                  style={[
                    styles.completedRow,
                    { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Text style={[styles.completedText, { color: colors.textPrimary }]}>
                    Set {s.setNumber}: {s.weightKg} kg × {s.reps} reps
                  </Text>
                  <Text style={[styles.completedCheck, { color: colors.statusConnected }]}>
                    ✓ Logged
                  </Text>
                </View>
              ))}
            </View>

            <AppButton
              label={
                setsForCurrent.length >= targetSets
                  ? `All ${targetSets} Sets Logged ✓`
                  : 'Log & Complete Set'
              }
              onPress={handleLogSet}
              disabled={setsForCurrent.length >= targetSets}
              variant="primary"
            />
          </GradientCard>
        ) : (
          <GradientCard style={styles.exerciseCard}>
            <Text style={[styles.exerciseTitle, { color: colors.textPrimary }]}>
              Free Conditioning Session
            </Text>
            <Text style={[styles.exerciseTarget, { color: colors.textMuted }]}>
              No prescribed exercise template attached. Track duration, HR, and high-speed meters before saving.
            </Text>
          </GradientCard>
        )}

        <GradientCard style={styles.sprintCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.overline, { color: colors.textMuted }]}>
                INTERVAL / REST TIMER
              </Text>
              <Text style={[styles.sprintClock, { color: colors.accentPrimary }]}>
                {formatTimer(sprintCountdown)}
              </Text>
            </View>
            <View style={styles.sprintBtns}>
              <TouchableOpacity
                onPress={() => setSprintCountdown((s) => s + 15)}
                style={[
                  styles.sprintRestBtn,
                  { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
                ]}
              >
                <Text style={[styles.sprintBtnText, { color: colors.textPrimary }]}>
                  +15s Rest
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSprintRunning((r) => !r)}
                style={[
                  styles.sprintStartBtn,
                  { backgroundColor: colors.accentSecondary },
                ]}
              >
                <Text style={[styles.sprintBtnText, { color: '#1E1545' }]}>
                  {sprintRunning ? 'Pause' : 'Start Timer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </GradientCard>

        {nextExercise ? (
          <TouchableOpacity
            onPress={() => handleSelectExercise(exerciseIdx + 1)}
            style={[
              styles.upNextBox,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.overline, { color: colors.textMuted }]}>UP NEXT</Text>
            <Text style={[styles.upNextTitle, { color: colors.textPrimary }]}>
              {nextExercise.exercise_catalog?.name ?? 'Next Block'} ({nextExercise.target_sets} × {nextExercise.target_reps})
            </Text>
          </TouchableOpacity>
        ) : null}

        <AppButton
          label={saving ? 'Saving Workout Execution...' : 'End Session & Save to DB  →'}
          onPress={handleEndSession}
          disabled={saving}
          variant="secondary"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  mutedMsg: {
    ...typography.bodyMedium,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  errorBanner: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  errorText: {
    ...typography.captionBold,
  },
  pausePill: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pauseText: {
    ...typography.micro,
  },
  biometricHero: {
    gap: spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  overline: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  bpmLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  bpmHuge: {
    ...typography.metricStatLg,
    fontSize: 44,
  },
  bpmUnit: {
    ...typography.captionBold,
  },
  heroRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  timerText: {
    ...typography.captionBold,
  },
  hrAdjustRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  exTabsRow: {
    gap: 8,
  },
  exTab: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  exTabText: {
    ...typography.captionBold,
    fontSize: 12,
  },
  exerciseCard: {
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  oneRmTag: {
    ...typography.captionBold,
  },
  exerciseTitle: {
    ...typography.heading1,
    fontSize: 22,
  },
  exerciseTarget: {
    ...typography.captionLabel,
  },
  steppersRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepperBox: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 8,
  },
  stepperLabel: {
    ...typography.micro,
  },
  stepperValue: {
    ...typography.heading2,
  },
  stepperControls: {
    flexDirection: 'row',
    gap: 8,
  },
  ctrlBtn: {
    flex: 1,
    borderRadius: radii.sm,
    paddingVertical: 8,
    alignItems: 'center',
  },
  ctrlText: {
    ...typography.captionBold,
    fontSize: 12,
  },
  completedList: {
    gap: 6,
  },
  completedRow: {
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completedText: {
    ...typography.captionBold,
  },
  completedCheck: {
    ...typography.micro,
  },
  sprintCard: {
    gap: spacing.sm,
  },
  sprintClock: {
    ...typography.metricStatLg,
    fontSize: 32,
  },
  sprintBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  sprintRestBtn: {
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sprintStartBtn: {
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sprintBtnText: {
    ...typography.captionBold,
  },
  upNextBox: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  upNextTitle: {
    ...typography.heading2,
    fontSize: 16,
  },
});
