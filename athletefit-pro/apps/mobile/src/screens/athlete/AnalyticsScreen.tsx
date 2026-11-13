import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import {
  getAthleteAnalyticsData,
  triggerWearableSyncAudit,
} from '@athletefit/database';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  PillChip,
} from '../../components/AppPrimitives';
import {
  BarChartMicrocycle,
  MicrocycleBarDatum,
} from '../../components/TelemetryVisuals';

interface AnalyticsScreenProps {
  userId: string;
}

type TimeRange = '7D' | '1M' | 'Season';
type AnalyticsData = Awaited<ReturnType<typeof getAthleteAnalyticsData>>;

function formatMinutesSeconds(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = Math.round(totalSec % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function AnalyticsScreen({ userId }: AnalyticsScreenProps) {
  const { colors } = useTheme();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [range, setRange] = useState<TimeRange>('7D');
  const [syncing, setSyncing] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await getAthleteAnalyticsData(supabase, userId);
      setData(res);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleForceSync = async () => {
    setSyncing(true);
    try {
      const activeWearable = (data?.wearables ?? []).find((w) => w.is_active);
      await triggerWearableSyncAudit(
        supabase,
        userId,
        activeWearable?.provider ?? undefined
      );
      await loadAnalytics();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Wearable sync audit failed.');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.accentPrimary} />
        <Text style={[styles.mutedText, { color: colors.textMuted }]}>
          Loading performance analytics...
        </Text>
      </View>
    );
  }

  const wearables = data?.wearables ?? [];
  const primaryWearable = wearables.find((w) => w.is_active) ?? wearables[0] ?? null;

  const now = Date.now();
  const cutoffMs =
    range === '7D'
      ? now - 7 * 86400_000
      : range === '1M'
        ? now - 30 * 86400_000
        : 0;

  const executions = (data?.executions ?? []).filter((e) => {
    const ts = new Date(e.started_at).getTime();
    return cutoffMs === 0 || ts >= cutoffMs;
  });

  const hsrChartData: MicrocycleBarDatum[] = executions
    .slice(0, 7)
    .reverse()
    .map((ex, idx, arr) => {
      const d = new Date(ex.started_at);
      const label = `${d.getMonth() + 1}/${d.getDate()}`;
      return {
        day: label,
        value: Math.round(ex.high_speed_running_meters ?? 0),
        active: idx === arr.length - 1,
      };
    });

  const totalHsr = executions.reduce(
    (sum, ex) => sum + (ex.high_speed_running_meters ?? 0),
    0
  );
  const peakSessionHr = executions.reduce(
    (max, ex) => Math.max(max, ex.peak_heart_rate ?? 0),
    0
  );

  const benchmarks = data?.benchmarks ?? [];
  const latestBench = benchmarks[0] ?? null;
  const prevBench = benchmarks[1] ?? null;
  const benchDelta =
    latestBench && prevBench
      ? Number((latestBench.result_seconds - prevBench.result_seconds).toFixed(1))
      : null;

  const readinessLogs = data?.readinessLogs ?? [];
  const latestReadiness = readinessLogs[0] ?? null;
  const prevReadiness = readinessLogs[1] ?? null;
  const rhrDelta =
    latestReadiness?.resting_heart_rate != null &&
    prevReadiness?.resting_heart_rate != null
      ? latestReadiness.resting_heart_rate - prevReadiness.resting_heart_rate
      : null;
  const hrvDelta =
    latestReadiness?.hrv_rmssd != null && prevReadiness?.hrv_rmssd != null
      ? Math.round(latestReadiness.hrv_rmssd - prevReadiness.hrv_rmssd)
      : null;

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.overline, { color: colors.accentPrimary }]}>
            PERFORMANCE TELEMETRY
          </Text>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
            Analytics &amp; Biometrics
          </Text>
        </View>
        <BadgePill
          label={primaryWearable?.is_active ? 'Connected' : 'Standby'}
          tone={primaryWearable?.is_active ? 'connected' : 'neutral'}
          dot
        />
      </View>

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

      <GradientCard style={styles.deviceBar}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.deviceTitle, { color: colors.textPrimary }]}>
              {primaryWearable
                ? primaryWearable.provider.replace('_', ' ').toUpperCase()
                : 'No Wearable Paired'}
            </Text>
            <Text style={[styles.deviceSub, { color: colors.textMuted }]}>
              {primaryWearable?.last_synced_at
                ? `Last synced ${new Date(primaryWearable.last_synced_at).toLocaleString()}`
                : 'Connect a wearable in Profile or sync to log audit'}
            </Text>
          </View>
          <BadgePill
            label={primaryWearable?.is_active ? 'Active' : 'Inactive'}
            tone={primaryWearable?.is_active ? 'connected' : 'neutral'}
            dot={Boolean(primaryWearable?.is_active)}
          />
        </View>
      </GradientCard>

      <View style={styles.rangeRow}>
        {(['7D', '1M', 'Season'] as const).map((tab) => (
          <PillChip
            key={tab}
            label={tab}
            selected={range === tab}
            onPress={() => setRange(tab)}
          />
        ))}
      </View>

      <GradientCard highlightBorder style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {latestBench ? `${latestBench.test_type} Benchmark` : 'Speed & Aerobic Benchmarks'}
          </Text>
          <BadgePill
            label={latestBench ? latestBench.recorded_date : 'No Records'}
            tone={latestBench ? 'lime' : 'neutral'}
          />
        </View>

        {latestBench ? (
          <View style={styles.broncoRow}>
            <Text style={[styles.broncoStat, { color: colors.textPrimary }]}>
              {latestBench.result_seconds >= 60
                ? formatMinutesSeconds(latestBench.result_seconds)
                : `${latestBench.result_seconds.toFixed(2)}s`}
            </Text>
            {benchDelta !== null ? (
              <Text
                style={[
                  styles.broncoDelta,
                  {
                    color:
                      benchDelta <= 0 ? colors.statusConnected : colors.statusWarning,
                  },
                ]}
              >
                {benchDelta > 0 ? `+${benchDelta}s` : `${benchDelta}s`} vs prior test
              </Text>
            ) : null}
          </View>
        ) : (
          <Text style={[styles.mutedText, { color: colors.textMuted }]}>
            No benchmark test results logged in the database yet.
          </Text>
        )}
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              High-Speed Running ({range})
            </Text>
            <Text style={[styles.hsrSub, { color: colors.textMuted }]}>
              {executions.length} completed sessions in window
            </Text>
          </View>
          <Text style={[styles.hsrTotal, { color: colors.accentPrimary }]}>
            {Math.round(totalHsr).toLocaleString()} m
          </Text>
        </View>

        {hsrChartData.length > 0 ? (
          <BarChartMicrocycle data={hsrChartData} />
        ) : (
          <View
            style={[
              styles.velocityNotice,
              { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.velocityText, { color: colors.textMuted }]}>
              No completed workout logs recorded for this {range} window yet.
            </Text>
          </View>
        )}

        <View
          style={[
            styles.velocityNotice,
            { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.velocityText, { color: colors.textPrimary }]}>
            Peak Session HR:{' '}
            <Text style={{ color: colors.accentPrimary }}>
              {peakSessionHr > 0 ? `${peakSessionHr} bpm` : '--'}
            </Text>
          </Text>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Resting HR &amp; HRV Trends
          </Text>
          <BadgePill
            label={
              latestReadiness?.readiness_status
                ? latestReadiness.readiness_status.toUpperCase()
                : 'NO DATA'
            }
            tone={
              latestReadiness?.readiness_status === 'optimal'
                ? 'connected'
                : latestReadiness?.readiness_status === 'attention'
                  ? 'warning'
                  : latestReadiness?.readiness_status === 'critical_hold'
                    ? 'danger'
                    : 'neutral'
            }
          />
        </View>

        <View style={styles.twinMetrics}>
          <View
            style={[
              styles.metricPillBox,
              { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
              Resting Heart Rate
            </Text>
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
              {latestReadiness?.resting_heart_rate != null
                ? `${latestReadiness.resting_heart_rate} BPM`
                : '--'}
            </Text>
            <Text style={[styles.metricDelta, { color: colors.statusConnected }]}>
              {rhrDelta !== null
                ? `${rhrDelta > 0 ? `+${rhrDelta}` : rhrDelta} bpm vs prev`
                : 'Latest daily log'}
            </Text>
          </View>

          <View
            style={[
              styles.metricPillBox,
              { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
              Overnight HRV
            </Text>
            <Text style={[styles.metricVal, { color: colors.accentPrimary }]}>
              {latestReadiness?.hrv_rmssd != null
                ? `${latestReadiness.hrv_rmssd} ms`
                : '--'}
            </Text>
            <Text style={[styles.metricDelta, { color: colors.accentSecondary }]}>
              {hrvDelta !== null
                ? `${hrvDelta > 0 ? `+${hrvDelta}` : hrvDelta} ms vs prev`
                : 'Latest daily log'}
            </Text>
          </View>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Connected IoT Telemetry
        </Text>
        {wearables.length === 0 ? (
          <Text style={[styles.mutedText, { color: colors.textMuted }]}>
            No wearables configured on this account yet.
          </Text>
        ) : (
          <View style={styles.iotList}>
            {wearables.map((w) => (
              <View key={w.id} style={styles.iotRow}>
                <Text style={[styles.iotName, { color: colors.textPrimary }]}>
                  {w.provider.replace('_', ' ').toUpperCase()}
                </Text>
                <BadgePill
                  label={w.is_active ? 'Connected' : 'Paused'}
                  tone={w.is_active ? 'connected' : 'neutral'}
                  dot={Boolean(w.is_active)}
                />
              </View>
            ))}
          </View>
        )}
        <AppButton
          label={syncing ? 'Logging Sync Audit...' : 'Force Telemetry Sync Now'}
          onPress={handleForceSync}
          disabled={syncing}
          variant="secondary"
        />
      </GradientCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  mutedText: {
    ...typography.captionLabel,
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  overline: {
    ...typography.micro,
    letterSpacing: 1,
  },
  pageTitle: {
    ...typography.heading1,
    marginTop: 2,
  },
  deviceBar: {
    padding: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  deviceTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  deviceSub: {
    ...typography.captionLabel,
    marginTop: 2,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heading2,
  },
  broncoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  broncoStat: {
    ...typography.metricStatLg,
    fontSize: 32,
  },
  broncoDelta: {
    ...typography.captionBold,
  },
  hsrSub: {
    ...typography.captionLabel,
    marginTop: 2,
  },
  hsrTotal: {
    ...typography.heading2,
  },
  velocityNotice: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  velocityText: {
    ...typography.captionBold,
  },
  twinMetrics: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricPillBox: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  metricLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  metricVal: {
    ...typography.heading2,
  },
  metricDelta: {
    ...typography.micro,
  },
  iotList: {
    gap: spacing.sm,
  },
  iotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iotName: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
});
