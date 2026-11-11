import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import {
  ZoneDistributionBar,
  ZoneSegment,
} from '../../components/TelemetryVisuals';
import { CompletedSessionMetrics } from '../../types/navigation';

interface WorkoutSummaryScreenProps {
  metrics: CompletedSessionMetrics;
  onSaveAndReturn: (updatedRpe: number, notes: string) => void;
}

const RPE_OPTIONS = [
  { value: 6, label: '6 • Moderate' },
  { value: 7, label: '7 • Hard' },
  { value: 8, label: '8 • Tough' },
  { value: 9, label: '9 • Max' },
  { value: 10, label: '10 • Peak' },
];

export function WorkoutSummaryScreen({
  metrics,
  onSaveAndReturn,
}: WorkoutSummaryScreenProps) {
  const { colors } = useTheme();
  const [selectedRpe, setSelectedRpe] = useState(metrics.rpe);
  const [notes, setNotes] = useState(metrics.coachNotes);
  const [sharedToast, setSharedToast] = useState(false);

  const summaryGrid = [
    {
      label: 'Total Tonnage',
      value: `${metrics.tonnageKg.toLocaleString()} kg`,
      delta: `+${metrics.tonnageDeltaKg} kg PR`,
      accent: colors.accentPrimary,
    },
    {
      label: 'Repeat Sprint Avg',
      value: `${metrics.sprintAvgSec} s`,
      delta: 'Top Backline Tier',
      accent: colors.statusConnected,
    },
    {
      label: 'High-Speed Dist',
      value: `${metrics.highSpeedMeters} m`,
      delta: '> 5.5 m/s GPS',
      accent: colors.accentSecondary,
    },
    {
      label: 'Peak Heart Rate',
      value: `${metrics.peakHr} bpm`,
      delta: 'Tanaka 96% Max',
      accent: colors.zone5,
    },
    {
      label: 'Zone 5 Effort',
      value: metrics.zone5Label,
      delta: 'Anaerobic Target',
      accent: colors.zone4,
    },
    {
      label: 'Collision Ready',
      value: metrics.collisionReadinessDelta,
      delta: 'Neck & Trap Primed',
      accent: colors.statusConnected,
    },
  ];

  const zoneSegments: ZoneSegment[] = [
    { zone: 'Z1', label: 'Zone 1 Recovery', minutes: '6:10', pct: 13, color: colors.zone1 },
    { zone: 'Z2', label: 'Zone 2 Aerobic Base', minutes: '11:20', pct: 24, color: colors.zone23 },
    { zone: 'Z3', label: 'Zone 3 Tempo', minutes: '10:40', pct: 22, color: colors.accentSecondary },
    { zone: 'Z4', label: 'Zone 4 Threshold', minutes: '11:36', pct: 24, color: colors.zone4 },
    { zone: 'Z5', label: 'Zone 5 Maximum', minutes: metrics.zone5Label, pct: 17, color: colors.zone5 },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Post-Workout Summary"
        subtitle={metrics.durationLabel}
        rightSlot={<BadgePill label="Apple Watch Synced" tone="connected" dot />}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBlock}>
          <BadgePill label="ACHIEVEMENT UNLOCKED" tone="lime" dot />
          <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
            Rugby Session Complete! 🏉⚡
          </Text>
          <Text style={[styles.heroSub, { color: colors.textMuted }]}>
            Match Day -3 Velocity Target Achieved
          </Text>
        </View>

        <View style={styles.metricGrid}>
          {summaryGrid.map((tile) => (
            <View
              key={tile.label}
              style={[
                styles.gridCard,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.gridLabel, { color: colors.textMuted }]}>
                {tile.label}
              </Text>
              <Text style={[styles.gridValue, { color: colors.textPrimary }]}>
                {tile.value}
              </Text>
              <Text style={[styles.gridDelta, { color: tile.accent }]}>
                {tile.delta}
              </Text>
            </View>
          ))}
        </View>

        <GradientCard style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              HR Zone Distribution
            </Text>
            <BadgePill label={metrics.durationLabel} tone="violet" />
          </View>
          <ZoneDistributionBar segments={zoneSegments} />
        </GradientCard>

        <GradientCard highlightBorder style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Adaptive Recalibration
            </Text>
            <BadgePill label="+12% Recovery Velocity" tone="connected" />
          </View>
          <Text style={[styles.insightBody, { color: colors.textMuted }]}>
            Your heart rate dropped 26 BPM within 60 seconds post-sprint. Tomorrow&apos;s MD-2 CNS taper volume will stay primed for Saturday&apos;s kickoff.
          </Text>
        </GradientCard>

        <GradientCard style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Rate Perceived Exertion (RPE)
          </Text>
          <View style={styles.rpeRow}>
            {RPE_OPTIONS.map((opt) => {
              const active = selectedRpe === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setSelectedRpe(opt.value)}
                  style={[
                    styles.rpeChip,
                    {
                      backgroundColor: active ? colors.accentPrimary : colors.bgInner,
                      borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rpeChipText,
                      { color: active ? colors.textOnAccent : colors.textPrimary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.notesLabel, { color: colors.textMuted }]}>
            Coach Notes &amp; Knock Feedback
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Left hamstring felt crisp at top-end 40m repeats..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.notesInput,
              {
                backgroundColor: colors.bgInner,
                borderColor: colors.borderSubtle,
                color: colors.textPrimary,
              },
            ]}
          />
        </GradientCard>

        <View style={styles.actions}>
          <AppButton
            label="Save & Return to Dashboard  →"
            onPress={() => onSaveAndReturn(selectedRpe, notes)}
            variant="primary"
          />
          <AppButton
            label={
              sharedToast
                ? '✓ Telemetry Card Copied for Coach Zarif'
                : 'Share Workout Telemetry Card'
            }
            onPress={() => setSharedToast(true)}
            variant="ghost"
          />
        </View>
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
  heroBlock: {
    gap: 6,
  },
  heroTitle: {
    ...typography.displayBoldMobile,
  },
  heroSub: {
    ...typography.bodyMedium,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridCard: {
    width: '48.5%',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  gridLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  gridValue: {
    ...typography.metricBold,
    fontSize: 20,
  },
  gridDelta: {
    ...typography.micro,
  },
  sectionCard: {
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...typography.heading2,
  },
  insightBody: {
    ...typography.captionLabel,
    lineHeight: 19,
  },
  rpeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rpeChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  rpeChipText: {
    ...typography.captionBold,
  },
  notesLabel: {
    ...typography.captionBold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  notesInput: {
    minHeight: 78,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  actions: {
    gap: spacing.sm,
  },
});
