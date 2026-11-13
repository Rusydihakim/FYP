import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { getAthleteDashboardData } from '@athletefit/database';
import { supabase } from '../../lib/supabase';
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
  userId: string;
  onStartWorkout: () => void;
  onOpenAnalytics: () => void;
  onOpenMessages: () => void;
  onOpenProfile: () => void;
}

type DashboardData = Awaited<ReturnType<typeof getAthleteDashboardData>>;

function getInitials(name: string | null | undefined): string {
  if (!name) return 'AF';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'AF';
}

export function DashboardScreen({
  userId,
  onStartWorkout,
  onOpenAnalytics,
  onOpenMessages,
  onOpenProfile,
}: DashboardScreenProps) {
  const { colors } = useTheme();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await getAthleteDashboardData(supabase, userId);
        if (active) setData(res);
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load dashboard telemetry.');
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

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color={colors.accentPrimary} />
        <Text style={[styles.stateText, { color: colors.textMuted }]}>
          Loading telemetry &amp; schedule...
        </Text>
      </View>
    );
  }

  if (errorMsg) {
    return (
      <View style={styles.centerState}>
        <Text style={[styles.stateText, { color: colors.statusDanger }]}>{errorMsg}</Text>
      </View>
    );
  }

  const fullName = data?.profile?.full_name ?? 'Athlete';
  const firstName = fullName.split(' ')[0] || 'Athlete';
  const initials = getInitials(fullName);
  const position = data?.athleteProfile?.primary_position ?? 'Position Unset';
  const orgName = data?.organization?.name ?? 'Independent Athlete';
  const activeWearable = (data?.wearableConnections ?? []).find((w) => w.is_active);
  const openHold = (data?.openInjuries ?? []).find((i) => i.contact_cleared === false);

  const latestReadiness = data?.readinessLogs?.[0] ?? null;
  const score = latestReadiness?.recovery_score ?? 0;

  let readinessBadge: {
    label: string;
    tone: 'connected' | 'warning' | 'danger' | 'neutral';
  } = { label: 'No Log Today', tone: 'neutral' };
  let readinessTitle = 'Awaiting Daily Log';
  let readinessSub = 'Sync your wearable or record morning wellness metrics to calculate readiness.';

  if (openHold) {
    readinessBadge = {
      label: `Medical Hold • ${openHold.rtp_stage ?? 'RTP'}`,
      tone: 'danger',
    };
    readinessTitle = openHold.injury_name;
    readinessSub = openHold.notes || 'Contact clearance restricted by medical staff.';
  } else if (latestReadiness) {
    const st = latestReadiness.readiness_status;
    if (st === 'optimal') {
      readinessBadge = { label: 'High Readiness', tone: 'connected' };
      readinessTitle = 'Cleared for Full Load';
    } else if (st === 'attention') {
      readinessBadge = { label: 'Monitor Load', tone: 'warning' };
      readinessTitle = 'Sub-Max Adaptation Recommended';
    } else if (st === 'critical_hold') {
      readinessBadge = { label: 'Recovery Focus', tone: 'danger' };
      readinessTitle = 'Prioritize Active Recovery';
    }
    readinessSub = `Logged ${latestReadiness.log_date} • ${data?.completedWorkoutCount ?? 0} total sessions completed.`;
  }

  const readinessMetrics = [
    {
      label: 'Resting Heart Rate',
      value:
        latestReadiness?.resting_heart_rate != null
          ? `${latestReadiness.resting_heart_rate} bpm`
          : '--',
      status: latestReadiness?.resting_heart_rate != null ? 'Recorded' : 'Pending',
    },
    {
      label: 'Sleep Duration',
      value:
        latestReadiness?.sleep_minutes != null
          ? `${Math.floor(latestReadiness.sleep_minutes / 60)}h ${latestReadiness.sleep_minutes % 60}m`
          : '--',
      status: latestReadiness?.is_sleep_tracked ? 'Tracked' : 'Pending',
    },
    {
      label: 'Collision Soreness',
      value:
        latestReadiness?.collision_soreness_score != null
          ? `${latestReadiness.collision_soreness_score}/10`
          : '--',
      status:
        latestReadiness?.collision_soreness_score != null
          ? latestReadiness.collision_soreness_score <= 4
            ? 'Low'
            : 'Elevated'
          : 'Pending',
    },
    {
      label: 'HRV RMSSD',
      value:
        latestReadiness?.hrv_rmssd != null ? `${latestReadiness.hrv_rmssd} ms` : '--',
      status: latestReadiness?.is_hrv_tracked ? 'Tracked' : 'Pending',
    },
  ];

  const nextScheduled = data?.scheduledWorkouts?.[0] ?? null;
  const fallbackTemplate = data?.programTemplates?.[0] ?? null;
  const workoutTitle =
    nextScheduled?.workout_templates?.title ??
    fallbackTemplate?.title ??
    'Open Conditioning Session';
  const focusPillar =
    nextScheduled?.workout_templates?.focus_pillar ??
    fallbackTemplate?.focus_pillar ??
    'GENERAL';
  const microDay =
    nextScheduled?.microcycle_day ?? fallbackTemplate?.microcycle_day ?? 'TODAY';
  const durationMin =
    nextScheduled?.workout_templates?.estimated_duration_min ??
    fallbackTemplate?.estimated_duration_min ??
    null;

  const latestSample = data?.telemetrySamples?.[0] ?? null;
  const scheduleItems =
    (data?.scheduledWorkouts?.length ?? 0) > 0
      ? data!.scheduledWorkouts.map((s) => ({
          id: s.id,
          code: s.microcycle_day,
          focus: s.workout_templates?.focus_pillar ?? s.status ?? 'scheduled',
          status: s.status === 'completed' ? ('done' as const) : ('today' as const),
        }))
      : (data?.programTemplates ?? []).map((t, idx) => ({
          id: t.id,
          code: t.microcycle_day,
          focus: t.focus_pillar,
          status: idx === 0 ? ('today' as const) : ('upcoming' as const),
        }));

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.brandKicker, { color: colors.accentPrimary }]}>
            {orgName.toUpperCase()}
          </Text>
          <Text style={[styles.greeting, { color: colors.textPrimary }]}>
            Hello, {firstName}
          </Text>
          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {position} • {data?.athleteProfile?.sport_id?.replace('_', ' ').toUpperCase() ?? 'ATHLETE'}
          </Text>
        </View>
        <View style={styles.topRight}>
          <BadgePill
            label={
              activeWearable
                ? `Synced • ${activeWearable.provider.replace('_', ' ')}`
                : 'No Wearable'
            }
            tone={activeWearable ? 'lime' : 'neutral'}
            dot={Boolean(activeWearable)}
          />
          <TouchableOpacity
            onPress={onOpenProfile}
            style={[
              styles.avatarCircle,
              { backgroundColor: colors.bgSurface, borderColor: colors.accentPrimary },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.accentPrimary }]}>
              {initials}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View
        style={[
          styles.microBanner,
          { backgroundColor: colors.bgSurface, borderColor: colors.accentSecondary },
        ]}
      >
        <BadgePill label={`${microDay} • ${focusPillar}`} tone="orchid" />
        <Text style={[styles.microBannerText, { color: colors.textPrimary }]}>
          {nextScheduled
            ? `Scheduled for ${nextScheduled.scheduled_date}`
            : `${orgName} • Active Program`}
        </Text>
      </View>

      <GradientCard highlightBorder style={styles.readinessCard}>
        <View style={styles.readinessTop}>
          <ReadinessRing score={score} label="Readiness" size={108} />
          <View style={styles.readinessCopy}>
            <BadgePill
              label={readinessBadge.label}
              tone={readinessBadge.tone}
              dot
            />
            <Text style={[styles.readinessTitle, { color: colors.textPrimary }]}>
              {readinessTitle}
            </Text>
            <Text style={[styles.readinessSub, { color: colors.textMuted }]}>
              {readinessSub}
            </Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          {readinessMetrics.map((item) => (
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
              <Text
                style={[
                  styles.metricStatus,
                  {
                    color:
                      item.value === '--'
                        ? colors.textMuted
                        : colors.statusConnected,
                  },
                ]}
              >
                {item.status}
              </Text>
            </View>
          ))}
        </View>
      </GradientCard>

      <GradientCard style={styles.workoutCard}>
        <View style={styles.workoutTopRow}>
          <BadgePill label={focusPillar.toUpperCase()} tone="lime" />
          <TouchableOpacity onPress={onOpenMessages}>
            <Text style={[styles.coachCueLink, { color: colors.accentSecondary }]}>
              {data?.latestCoachNote ? 'Coach Note • View' : 'Coach Chat →'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.workoutTitle, { color: colors.textPrimary }]}>
          {workoutTitle}
        </Text>
        <Text style={[styles.workoutMeta, { color: colors.textMuted }]}>
          {durationMin ? `${durationMin} mins` : 'Live Logger'} • {microDay} •{' '}
          {data?.completedWorkoutCount ?? 0} sessions logged
        </Text>

        {data?.latestCoachNote ? (
          <View
            style={[
              styles.coachNoteBox,
              { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.coachNoteLabel, { color: colors.accentSecondary }]}>
              {data.latestCoachNote.coachName}
            </Text>
            <Text style={[styles.coachNoteText, { color: colors.textPrimary }]}>
              {data.latestCoachNote.text}
            </Text>
          </View>
        ) : null}

        <AppButton
          label="Begin Today's Workout  →"
          onPress={onStartWorkout}
          variant="primary"
        />
      </GradientCard>

      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionOverline, { color: colors.textMuted }]}>
          PROGRAM MICROCYCLE
        </Text>
        {scheduleItems.length === 0 ? (
          <View
            style={[
              styles.emptyRow,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              No scheduled microcycle sessions yet.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.weekRow}
          >
            {scheduleItems.map((day, index) => {
              const isToday = day.status === 'today' && index === 0;
              const isDone = day.status === 'done';
              return (
                <View
                  key={day.id}
                  style={[
                    styles.dayPill,
                    {
                      backgroundColor: isToday
                        ? colors.accentPrimary
                        : colors.bgSurface,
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
                    numberOfLines={1}
                  >
                    {day.focus} {isDone ? '✓' : isToday ? '⚡' : ''}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>

      <TouchableOpacity activeOpacity={0.85} onPress={onOpenAnalytics}>
        <GradientCard style={styles.telemetryStrip}>
          <View style={styles.telemetryHeader}>
            <View>
              <Text style={[styles.sectionOverline, { color: colors.textMuted }]}>
                LATEST TELEMETRY SAMPLE
              </Text>
              <Text style={[styles.telemetryBpm, { color: colors.textPrimary }]}>
                {latestSample?.heart_rate != null
                  ? `${latestSample.heart_rate} BPM`
                  : '-- BPM • No Stream Yet'}
              </Text>
            </View>
            <BadgePill
              label={
                latestSample?.hr_zone != null
                  ? `Zone ${latestSample.hr_zone}`
                  : 'Awaiting Sync'
              }
              tone={latestSample ? 'connected' : 'neutral'}
              dot={Boolean(latestSample)}
            />
          </View>
          <PulseWaveGraphic
            accentColor={
              latestSample ? colors.statusConnected : colors.textMuted
            }
          />
        </GradientCard>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  stateText: {
    ...typography.bodyMedium,
    textAlign: 'center',
  },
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
  coachNoteBox: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  coachNoteLabel: {
    ...typography.micro,
  },
  coachNoteText: {
    ...typography.captionLabel,
    lineHeight: 18,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  sectionOverline: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  emptyRow: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  emptyText: {
    ...typography.captionLabel,
  },
  weekRow: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  dayPill: {
    minWidth: 82,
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
