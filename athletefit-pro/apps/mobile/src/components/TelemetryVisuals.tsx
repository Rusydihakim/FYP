import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../theme/ThemeContext';

interface ReadinessRingProps {
  score: number;
  label?: string;
  size?: number;
}

export function ReadinessRing({
  score,
  label = 'Readiness',
  size = 112,
}: ReadinessRingProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, score));
  const innerSize = size - 18;

  return (
    <View
      style={[
        styles.ringOuter,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: colors.borderSubtle,
          backgroundColor: colors.bgInner,
        },
      ]}
    >
      <View
        style={[
          styles.ringAccentArc,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderTopColor: colors.accentPrimary,
            borderRightColor: clamped >= 50 ? colors.accentPrimary : 'transparent',
            borderBottomColor: clamped >= 75 ? colors.accentSecondary : 'transparent',
            borderLeftColor: clamped >= 90 ? colors.accentSecondary : 'transparent',
          },
        ]}
      />
      <View
        style={[
          styles.ringInner,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: colors.bgSurface,
          },
        ]}
      >
        <Text style={[styles.ringScore, { color: colors.textPrimary }]}>{clamped}%</Text>
        <Text style={[styles.ringLabel, { color: colors.accentPrimary }]}>{label}</Text>
      </View>
    </View>
  );
}

const DEFAULT_PULSE_BARS = [12, 16, 14, 34, 8, 28, 16, 14, 22, 38, 10, 26, 15, 18, 32, 12];

export function PulseWaveGraphic({
  bars = DEFAULT_PULSE_BARS,
  accentColor,
}: {
  bars?: number[];
  accentColor?: string;
}) {
  const { colors } = useTheme();
  const activeColor = accentColor ?? colors.accentPrimary;

  return (
    <View style={[styles.waveContainer, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}>
      {bars.map((height, idx) => {
        const isPeak = height >= 28;
        return (
          <View
            key={`${idx}-${height}`}
            style={[
              styles.waveBar,
              {
                height,
                backgroundColor: isPeak ? activeColor : colors.accentSecondary,
                opacity: isPeak ? 1 : 0.45 + (idx % 3) * 0.15,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

export interface ZoneSegment {
  zone: string;
  label: string;
  minutes: string;
  pct: number;
  color: string;
}

export function ZoneDistributionBar({ segments }: { segments: ZoneSegment[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.zoneWrap}>
      <View style={[styles.zoneTrack, { backgroundColor: colors.bgInner }]}>
        {segments.map((seg) => (
          <View
            key={seg.zone}
            style={{
              flex: Math.max(seg.pct, 4),
              backgroundColor: seg.color,
              height: '100%',
            }}
          />
        ))}
      </View>
      <View style={styles.zoneRows}>
        {segments.map((seg) => (
          <View key={seg.zone} style={styles.zoneRow}>
            <View style={styles.zoneRowLeft}>
              <View style={[styles.zoneDot, { backgroundColor: seg.color }]} />
              <Text style={[styles.zoneName, { color: colors.textPrimary }]}>{seg.label}</Text>
            </View>
            <Text style={[styles.zoneMeta, { color: colors.textMuted }]}>
              {seg.minutes} ({seg.pct}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export interface MicrocycleBarDatum {
  day: string;
  value: number;
  active?: boolean;
}

export function BarChartMicrocycle({ data }: { data: MicrocycleBarDatum[] }) {
  const { colors } = useTheme();
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.chartRow}>
      {data.map((item) => {
        const barH = Math.max(12, Math.round((item.value / maxVal) * 86));
        return (
          <View key={item.day} style={styles.chartCol}>
            <View style={styles.chartBarArea}>
              <View
                style={[
                  styles.chartBar,
                  {
                    height: barH,
                    backgroundColor: item.active ? colors.accentPrimary : colors.accentTertiary,
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.chartDay,
                { color: item.active ? colors.accentPrimary : colors.textMuted },
              ]}
            >
              {item.day}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ringOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    position: 'relative',
  },
  ringAccentArc: {
    position: 'absolute',
    borderWidth: 7,
  },
  ringInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringScore: {
    ...typography.metricBold,
    fontSize: 24,
  },
  ringLabel: {
    ...typography.micro,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  waveContainer: {
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  waveBar: {
    flex: 1,
    borderRadius: radii.pill,
  },
  zoneWrap: {
    gap: spacing.md,
  },
  zoneTrack: {
    height: 12,
    borderRadius: radii.pill,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 2,
  },
  zoneRows: {
    gap: 8,
  },
  zoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  zoneRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  zoneDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  zoneName: {
    ...typography.captionLabel,
    fontSize: 13,
  },
  zoneMeta: {
    ...typography.captionBold,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 112,
    paddingTop: spacing.sm,
    gap: 6,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  chartBarArea: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  chartBar: {
    width: '72%',
    borderRadius: 6,
  },
  chartDay: {
    ...typography.micro,
  },
});
