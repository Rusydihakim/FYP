import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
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

type TimeRange = '7D' | '1M' | 'Season';

const HSRS_BY_RANGE: Record<TimeRange, MicrocycleBarDatum[]> = {
  '7D': [
    { day: 'MD+1', value: 180 },
    { day: 'MD-4', value: 620 },
    { day: 'MD-3', value: 940, active: true },
    { day: 'MD-2', value: 420 },
    { day: 'MD-1', value: 240 },
    { day: 'MD', value: 1120 },
    { day: 'OFF', value: 80 },
  ],
  '1M': [
    { day: 'W1', value: 1180 },
    { day: 'W2', value: 1340 },
    { day: 'W3', value: 1290 },
    { day: 'W4', value: 1420, active: true },
  ],
  Season: [
    { day: 'Aug', value: 4100 },
    { day: 'Sep', value: 4850 },
    { day: 'Oct', value: 5210, active: true },
  ],
};

export function AnalyticsScreen() {
  const { colors } = useTheme();
  const [range, setRange] = useState<TimeRange>('7D');
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedLabel, setLastSyncedLabel] = useState('Synced 2m ago');

  const handleForceSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setLastSyncedLabel('Synced just now');
    }, 650);
  };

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
        <BadgePill label="Live" tone="connected" dot />
      </View>

      <GradientCard style={styles.deviceBar}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.deviceTitle, { color: colors.textPrimary }]}>
              Apple Watch Ultra • 84% Battery
            </Text>
            <Text style={[styles.deviceSub, { color: colors.textMuted }]}>
              {lastSyncedLabel} • BLE + GPS Active
            </Text>
          </View>
          <BadgePill label="Connected" tone="connected" dot />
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
            Bronco Aerobic Test Progression
          </Text>
          <BadgePill label="Elite Backs Zone" tone="lime" />
        </View>

        <View style={styles.broncoRow}>
          <Text style={[styles.broncoStat, { color: colors.textPrimary }]}>
            4:48 <Text style={{ fontSize: 16, color: colors.textMuted }}>min (PB)</Text>
          </Text>
          <Text style={[styles.broncoDelta, { color: colors.statusConnected }]}>
            −14s this microcycle
          </Text>
        </View>

        <View style={styles.vo2Meta}>
          <Text style={[styles.vo2Label, { color: colors.textMuted }]}>
            Peak Aerobic VO2 Capacity
          </Text>
          <Text style={[styles.vo2Pct, { color: colors.accentPrimary }]}>94.2%</Text>
        </View>
        <View style={[styles.vo2Track, { backgroundColor: colors.bgInner }]}>
          <View
            style={[
              styles.vo2Fill,
              { width: '94%', backgroundColor: colors.accentPrimary },
            ]}
          />
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Weekly High-Speed Running
            </Text>
            <Text style={[styles.hsrSub, { color: colors.textMuted }]}>
              Meters above 5.5 m/s threshold
            </Text>
          </View>
          <Text style={[styles.hsrTotal, { color: colors.accentPrimary }]}>1,420 m</Text>
        </View>

        <BarChartMicrocycle data={HSRS_BY_RANGE[range]} />

        <View
          style={[
            styles.velocityNotice,
            { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.velocityText, { color: colors.textPrimary }]}>
            Max Velocity Exposure: <Text style={{ color: colors.accentPrimary }}>9.6 m/s</Text> • Hamstring Shield OK
          </Text>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Resting HR &amp; HRV Trends
          </Text>
          <BadgePill label="Autonomic Readiness: High" tone="connected" />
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
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>52 BPM</Text>
            <Text style={[styles.metricDelta, { color: colors.statusConnected }]}>
              −4 bpm vs avg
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
            <Text style={[styles.metricVal, { color: colors.accentPrimary }]}>74 ms</Text>
            <Text style={[styles.metricDelta, { color: colors.accentSecondary }]}>
              +10 ms baseline
            </Text>
          </View>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Connected IoT Telemetry
        </Text>
        <View style={styles.iotList}>
          <View style={styles.iotRow}>
            <Text style={[styles.iotName, { color: colors.textPrimary }]}>
              Catapult / Apple Watch Ultra
            </Text>
            <BadgePill label="GPS + HR Stream" tone="connected" dot />
          </View>
          <View style={styles.iotRow}>
            <Text style={[styles.iotName, { color: colors.textPrimary }]}>
              WHOOP 4.0 API
            </Text>
            <BadgePill label="Recovery Linked" tone="orchid" dot />
          </View>
        </View>
        <AppButton
          label={syncing ? 'Syncing Wearable Packets...' : 'Force Telemetry Sync Now'}
          onPress={handleForceSync}
          variant="secondary"
        />
      </GradientCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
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
  vo2Meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vo2Label: {
    ...typography.captionLabel,
  },
  vo2Pct: {
    ...typography.captionBold,
  },
  vo2Track: {
    height: 10,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  vo2Fill: {
    height: 10,
    borderRadius: radii.pill,
  },
  hsrSub: {
    ...typography.captionLabel,
  },
  hsrTotal: {
    ...typography.metricBold,
    fontSize: 22,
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
    gap: spacing.md,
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
    ...typography.metricBold,
    fontSize: 20,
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
