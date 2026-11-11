import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../../components/AppPrimitives';
import { PulseWaveGraphic } from '../../components/TelemetryVisuals';
import { CompletedSessionMetrics, DEFAULT_SESSION_SUMMARY } from '../../types/navigation';

interface ActiveWorkoutScreenProps {
  onBack: () => void;
  onFinishSession: (summary: CompletedSessionMetrics) => void;
}

interface LoggedSet {
  setNumber: number;
  weightKg: number;
  reps: number;
}

export function ActiveWorkoutScreen({
  onBack,
  onFinishSession,
}: ActiveWorkoutScreenProps) {
  const { colors } = useTheme();
  const [paused, setPaused] = useState(false);
  const [liveBpm, setLiveBpm] = useState(141);
  const [elapsedSeconds, setElapsedSeconds] = useState(24 * 60 + 15);
  const [kcal, setKcal] = useState(348);

  const [loadKg, setLoadKg] = useState(140);
  const [reps, setReps] = useState(4);
  const [completedSets, setCompletedSets] = useState<LoggedSet[]>([
    { setNumber: 1, weightKg: 140, reps: 4 },
    { setNumber: 2, weightKg: 140, reps: 4 },
  ]);

  const [sprintCountdown, setSprintCountdown] = useState(74);
  const [sprintRunning, setSprintRunning] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      setLiveBpm((prev) => (prev >= 184 ? 148 : prev + 2));
      setKcal((prev) => (prev % 3 === 0 ? prev + 1 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    if (!sprintRunning || sprintCountdown <= 0) return;
    const timer = setInterval(() => {
      setSprintCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [sprintRunning, sprintCountdown]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const currentSetNum = Math.min(4, completedSets.length + 1);

  const handleLogSet = () => {
    if (completedSets.length >= 4) return;
    setCompletedSets((prev) => [
      ...prev,
      { setNumber: prev.length + 1, weightKg: loadKg, reps },
    ]);
  };

  const handleEndSession = () => {
    const loggedTonnage = completedSets.reduce(
      (sum, s) => sum + s.weightKg * s.reps,
      0
    );
    onFinishSession({
      ...DEFAULT_SESSION_SUMMARY,
      tonnageKg: Math.max(7420, 6300 + loggedTonnage),
      peakHr: Math.max(184, liveBpm),
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Live Biometric Logger"
        subtitle="LIVE TELEMETRY • MD-3 POWER"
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
        <GradientCard highlightBorder style={styles.biometricHero}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={[styles.overline, { color: colors.textMuted }]}>
                HIGH-GLARE LIVE TELEMETRY
              </Text>
              <View style={styles.bpmLine}>
                <Text style={[styles.bpmHuge, { color: colors.textPrimary }]}>
                  {liveBpm}
                </Text>
                <Text style={[styles.bpmUnit, { color: colors.accentPrimary }]}>BPM</Text>
              </View>
            </View>
            <View style={styles.heroRight}>
              <BadgePill label="Zone 5: Maximum Effort" tone="danger" dot />
              <Text style={[styles.timerText, { color: colors.textPrimary }]}>
                {formatTimer(elapsedSeconds)} • {kcal} kcal
              </Text>
            </View>
          </View>
          <PulseWaveGraphic accentColor={colors.zone5} />
        </GradientCard>

        <GradientCard style={styles.exerciseCard}>
          <View style={styles.rowBetween}>
            <BadgePill label={`SET ${currentSetNum} OF 4 • MATCH POWER BLOCK`} tone="lime" />
            <Text style={[styles.oneRmTag, { color: colors.accentSecondary }]}>
              85% 1RM
            </Text>
          </View>

          <Text style={[styles.exerciseTitle, { color: colors.textPrimary }]}>
            Trap Bar Deadlift Jumps
          </Text>
          <Text style={[styles.exerciseTarget, { color: colors.textMuted }]}>
            Target: 4 Reps @ 85% 1RM (140 kg)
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
                  onPress={() => setLoadKg((k) => Math.max(40, k - 2.5))}
                  style={[styles.ctrlBtn, { backgroundColor: colors.bgSurface }]}
                >
                  <Text style={[styles.ctrlText, { color: colors.textPrimary }]}>−2.5</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setLoadKg((k) => Math.min(260, k + 2.5))}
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
                  onPress={() => setReps((r) => Math.min(12, r + 1))}
                  style={[styles.ctrlBtn, { backgroundColor: colors.accentPrimary }]}
                >
                  <Text style={[styles.ctrlText, { color: colors.textOnAccent }]}>+1</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.completedList}>
            {completedSets.map((s) => (
              <View
                key={s.setNumber}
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
              completedSets.length >= 4
                ? 'All 4 Sets Completed ✓'
                : 'Log & Complete Set'
            }
            onPress={handleLogSet}
            disabled={completedSets.length >= 4}
            variant="primary"
          />
        </GradientCard>

        <GradientCard style={styles.safetyCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardHeading, { color: colors.textPrimary }]}>
              4-Way Isometric Neck Hold
            </Text>
            <BadgePill label="100% Compliant" tone="connected" dot />
          </View>
          <Text style={[styles.safetyDesc, { color: colors.textMuted }]}>
            Concussion Gate Protocol • 3 × 15s isometric bridge holds cleared pre-contact.
          </Text>
        </GradientCard>

        <GradientCard style={styles.sprintCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.overline, { color: colors.textMuted }]}>
                SMART ANAEROBIC SPRINT TIMER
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
                  {sprintRunning ? 'Pause' : 'Start Sprint'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </GradientCard>

        <View
          style={[
            styles.upNextBox,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.overline, { color: colors.textMuted }]}>UP NEXT</Text>
          <Text style={[styles.upNextTitle, { color: colors.textPrimary }]}>
            Heavy Sled Drive (Scrum Simulation)
          </Text>
        </View>

        <AppButton
          label="End Rugby Session & View Summary  →"
          onPress={handleEndSession}
          variant="secondary"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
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
    gap: spacing.md,
  },
  stepperBox: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 6,
  },
  stepperLabel: {
    ...typography.micro,
  },
  stepperValue: {
    ...typography.metricBold,
  },
  stepperControls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  ctrlBtn: {
    flex: 1,
    borderRadius: radii.sm,
    paddingVertical: 7,
    alignItems: 'center',
  },
  ctrlText: {
    ...typography.captionBold,
  },
  completedList: {
    gap: 6,
  },
  completedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: radii.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  completedText: {
    ...typography.captionBold,
  },
  completedCheck: {
    ...typography.captionBold,
  },
  safetyCard: {
    gap: 6,
  },
  cardHeading: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  safetyDesc: {
    ...typography.captionLabel,
  },
  sprintCard: {
    padding: spacing.md,
  },
  sprintClock: {
    ...typography.metricStatLg,
    fontSize: 32,
    marginTop: 2,
  },
  sprintBtns: {
    gap: 8,
  },
  sprintRestBtn: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 7,
    alignItems: 'center',
  },
  sprintStartBtn: {
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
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
    ...typography.bodyMedium,
    fontWeight: '700',
  },
});
