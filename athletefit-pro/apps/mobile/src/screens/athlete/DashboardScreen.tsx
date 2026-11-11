import React from 'react';
import {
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
} from '../../components/AppPrimitives';
import {
  PulseWaveGraphic,
  ReadinessRing,
} from '../../components/TelemetryVisuals';

interface DashboardScreenProps {
  onStartWorkout: () => void;
  onOpenAnalytics: () => void;
  onOpenMessages: () => void;
  onOpenProfile: () => void;
}

const READINESS_METRICS = [
  { label: 'Resting Heart Rate', value: '52 bpm', status: 'Optimal' },
  { label: 'Sleep Quality', value: '7h 55m', status: 'Good Rest' },
  { label: 'Collision Soreness', value: 'Low', status: 'Match Ready' },
  { label: 'HRV Baseline', value: '72 ms', status: '+8% Baseline' },
];

const WEEK_SPLIT = [
  { code: 'MD-4', focus: 'Heavy', status: 'done' as const },
  { code: 'MD-3', focus: 'Power', status: 'today' as const },
  { code: 'MD-2', focus: 'Taper', status: 'upcoming' as const },
  { code: 'MD-1', focus: 'Primer', status: 'upcoming' as const },
  { code: 'MD', focus: 'Game 🏆', status: 'upcoming' as const },
  { code: 'MD+1', focus: 'Flush', status: 'upcoming' as const },
  { code: 'MD+2', focus: 'Off', status: 'upcoming' as const },
];

const WORKOUT_CHIPS = ['Trap Bar Jumps', '40m Sprint Repeats', 'Neck Armor Holds'];

export function DashboardScreen({
  onStartWorkout,
  onOpenAnalytics,
  onOpenMessages,
  onOpenProfile,
}: DashboardScreenProps) {
  const { colors } = useTheme();

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.brandKicker, { color: colors.accentPrimary }]}>
            ATHLETEFIT PRO • TODAY
          </Text>
          <Text style={[styles.greeting, { color: colors.textPrimary }]}>
            Good morning, Eliya 👋
          </Text>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            Wednesday, Oct 25 • Fly-half
          </Text>
        </View>
        <View style={styles.topRight}>
          <BadgePill label="Synced 2m ago" tone="lime" dot />
          <TouchableOpacity
            onPress={onOpenProfile}
            style={[
              styles.avatarCircle,
              { backgroundColor: colors.bgSurface, borderColor: colors.accentPrimary },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.accentPrimary }]}>ES</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          styles.microBanner,
          { backgroundColor: colors.bgSurface, borderColor: colors.accentSecondary },
        ]}
      >
        <BadgePill label="Match Day -3 (Power Phase)" tone="orchid" />
        <Text style={[styles.microBannerText, { color: colors.textPrimary }]}>
          3 Days to Saturday Kickoff vs. Harlequins
        </Text>
      </View>

      <GradientCard highlightBorder style={styles.readinessCard}>
        <View style={styles.readinessTop}>
          <ReadinessRing score={88} label="Readiness" size={108} />
          <View style={styles.readinessCopy}>
            <BadgePill label="High Readiness" tone="connected" dot />
            <Text style={[styles.readinessTitle, { color: colors.textPrimary }]}>
              Primed for Max Velocity
            </Text>
            <Text style={[styles.readinessSub, { color: colors.textMuted }]}>
              Autonomic HRV (+8%) supports explosive power &amp; sprint repeats today.
            </Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          {READINESS_METRICS.map((item) => (
            <View
              key={item.label}
              style={[
                styles.metricCell,
                { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                {item.label}
              </Text>
              <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                {item.value}
              </Text>
              <Text style={[styles.metricStatus, { color: colors.statusConnected }]}>
                {item.status}
              </Text>
            </View>
          ))}
        </View>
      </GradientCard>

      <GradientCard style={styles.workoutCard}>
        <View style={styles.workoutTopRow}>
          <BadgePill label="AI-ADAPTED RUGBY SPLIT POWER" tone="lime" />
          <TouchableOpacity onPress={onOpenMessages}>
            <Text style={[styles.coachCueLink, { color: colors.accentSecondary }]}>
              Coach Cue ✓
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.workoutTitle, { color: colors.textPrimary }]}>
          Backline Power &amp; Sprint Intervals
        </Text>
        <Text style={[styles.workoutMeta, { color: colors.textMuted }]}>
          50 Mins • 5 Blocks • AI Intensity Tuned
        </Text>

        <View style={styles.chipRow}>
          {WORKOUT_CHIPS.map((chip) => (
            <View
              key={chip}
              style={[
                styles.exerciseChip,
                { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.exerciseChipText, { color: colors.textPrimary }]}>
                {chip}
              </Text>
            </View>
          ))}
        </View>

        <AppButton
          label="Begin Today's Workout  →"
          onPress={onStartWorkout}
          variant="primary"
        />
      </GradientCard>

      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionOverline, { color: colors.textMuted }]}>
          MATCH-WEEK MICROCYCLE
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.weekRow}
        >
          {WEEK_SPLIT.map((day) => {
            const isToday = day.status === 'today';
            const isDone = day.status === 'done';
            return (
              <View
                key={day.code}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: isToday ? colors.accentPrimary : colors.bgSurface,
                    borderColor: isToday
                      ? colors.accentPrimary
                      : isDone
                        ? colors.statusConnected
                        : colors.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayCode,
                    { color: isToday ? colors.textOnAccent : colors.textPrimary },
                  ]}
                >
                  {day.code}
                </Text>
                <Text
                  style={[
                    styles.dayFocus,
                    { color: isToday ? colors.textOnAccent : colors.textMuted },
                  ]}
                >
                  {day.focus} {isDone ? '✓' : isToday ? '⚡' : ''}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <TouchableOpacity activeOpacity={0.85} onPress={onOpenAnalytics}>
        <GradientCard style={styles.telemetryStrip}>
          <View style={styles.telemetryHeader}>
            <View>
              <Text style={[styles.sectionOverline, { color: colors.textMuted }]}>
                LIVE TELEMETRY SNIPPET
              </Text>
              <Text style={[styles.telemetryBpm, { color: colors.textPrimary }]}>
                68 BPM • Rest Status
              </Text>
            </View>
            <BadgePill label="Zone 1 Recovery" tone="connected" dot />
          </View>
          <PulseWaveGraphic accentColor={colors.statusConnected} />
        </GradientCard>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  brandKicker: {
    ...typography.micro,
    letterSpacing: 1,
  },
  greeting: {
    ...typography.heading1,
    marginTop: 2,
  },
  dateText: {
    ...typography.captionLabel,
    marginTop: 2,
  },
  topRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.captionBold,
  },
  microBanner: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 6,
  },
  microBannerText: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  readinessCard: {
    gap: spacing.lg,
  },
  readinessTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  readinessCopy: {
    flex: 1,
    gap: 6,
  },
  readinessTitle: {
    ...typography.heading2,
  },
  readinessSub: {
    ...typography.captionLabel,
    lineHeight: 18,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCell: {
    width: '48.5%',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 3,
  },
  metricLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  metricValue: {
    ...typography.metricBold,
    fontSize: 18,
  },
  metricStatus: {
    ...typography.micro,
  },
  workoutCard: {
    gap: spacing.md,
  },
  workoutTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coachCueLink: {
    ...typography.captionBold,
  },
  workoutTitle: {
    ...typography.heading1,
    fontSize: 21,
  },
  workoutMeta: {
    ...typography.captionLabel,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  exerciseChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  exerciseChipText: {
    ...typography.captionBold,
    fontSize: 11,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  sectionOverline: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  weekRow: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  dayPill: {
    minWidth: 74,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
  },
  dayCode: {
    ...typography.captionBold,
  },
  dayFocus: {
    ...typography.micro,
  },
  telemetryStrip: {
    gap: spacing.md,
  },
  telemetryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  telemetryBpm: {
    ...typography.heading2,
    marginTop: 2,
  },
});
