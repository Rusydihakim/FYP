import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../../theme/ThemeContext';
import { AppButton, BadgePill, GradientCard } from '../../components/AppPrimitives';
import { PulseWaveGraphic } from '../../components/TelemetryVisuals';
import { BrandLogo } from '../../components/BrandLogo';

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onLogIn: () => void;
}

const HIGHLIGHTS = [
  {
    icon: '🏉',
    title: 'AI Positional Splits',
    subtitle: 'Forwards & Backs microcycle tuning',
  },
  {
    icon: '⌚',
    title: 'IoT Pitch & Wearable Sync',
    subtitle: 'HealthKit • Mi Health • Garmin • Fitbit',
  },
  {
    icon: '⚡',
    title: 'Collision & Impact Durability',
    subtitle: 'G-force load, Bronco VO2 & Neck Armor',
  },
];

export function WelcomeScreen({ onGetStarted, onLogIn }: WelcomeScreenProps) {
  const { colors } = useTheme();
  const [liveBpm, setLiveBpm] = useState(141);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveBpm((prev) => (prev >= 144 ? 140 : prev + 1));
    }, 1400);
    return () => clearInterval(timer);
  }, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topStatusRow}>
          <BadgePill label="Telemetry Live" tone="connected" dot />
          <BadgePill label="Gradient 04 • Rugby v2.4" tone="violet" />
        </View>

        <View style={styles.hero}>
          <BrandLogo />
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            AthleteFit <Text style={{ color: colors.accentPrimary }}>Pro</Text>
          </Text>
          <Text style={[styles.tagline, { color: colors.accentSecondary }]}>
            Smart Training. Real-Time Telemetry.
          </Text>
          <Text style={[styles.description, { color: colors.textMuted }]}>
            AI-calibrated rugby strength, speed velocity, and wearable telemetry built for pitch-ready performance.
          </Text>
        </View>

        <GradientCard highlightBorder style={styles.liveCard}>
          <View style={styles.liveHeader}>
            <View>
              <Text style={[styles.cardOverline, { color: colors.textMuted }]}>
                LIVE BIOMETRICS • APPLE WATCH ULTRA
              </Text>
              <View style={styles.bpmRow}>
                <Text style={[styles.bpmValue, { color: colors.textPrimary }]}>{liveBpm}</Text>
                <Text style={[styles.bpmUnit, { color: colors.accentPrimary }]}>BPM</Text>
              </View>
            </View>
            <View style={styles.liveRightBadges}>
              <BadgePill label="Zone 4 Anaerobic" tone="orchid" dot />
              <Text style={[styles.peakLabel, { color: colors.accentPrimary }]}>88% Peak</Text>
            </View>
          </View>

          <PulseWaveGraphic />

          <View style={styles.metricStrip}>
            <View style={[styles.metricTile, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}>
              <Text style={[styles.metricTileLabel, { color: colors.textMuted }]}>Collision</Text>
              <Text style={[styles.metricTileVal, { color: colors.statusConnected }]}>94%</Text>
            </View>
            <View style={[styles.metricTile, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}>
              <Text style={[styles.metricTileLabel, { color: colors.textMuted }]}>Bronco VO2</Text>
              <Text style={[styles.metricTileVal, { color: colors.textPrimary }]}>52.4</Text>
            </View>
            <View style={[styles.metricTile, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}>
              <Text style={[styles.metricTileLabel, { color: colors.textMuted }]}>HRV</Text>
              <Text style={[styles.metricTileVal, { color: colors.accentPrimary }]}>68 ms</Text>
            </View>
          </View>
        </GradientCard>

        <View style={styles.highlights}>
          {HIGHLIGHTS.map((item) => (
            <View
              key={item.title}
              style={[
                styles.highlightRow,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.bgInner }]}>
                <Text style={styles.iconText}>{item.icon}</Text>
              </View>
              <View style={styles.highlightText}>
                <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.highlightSub, { color: colors.textMuted }]}>
                  {item.subtitle}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <AppButton label="Get Started  →" onPress={onGetStarted} variant="primary" />
          <AppButton label="Log In (Athlete / Coach)" onPress={onLogIn} variant="ghost" />
          <Text style={[styles.securityNote, { color: colors.textMuted }]}>
            🔒 HIPAA & GDPR Encrypted Biometric Telemetry Vault
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  topStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  title: {
    ...typography.displayBoldMobile,
    fontSize: 32,
    marginTop: spacing.xs,
  },
  tagline: {
    ...typography.heading2,
    fontSize: 16,
  },
  description: {
    ...typography.bodyRegular,
    textAlign: 'center',
    maxWidth: 320,
  },
  liveCard: {
    gap: spacing.md,
  },
  liveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardOverline: {
    ...typography.micro,
    letterSpacing: 0.7,
  },
  bpmRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  bpmValue: {
    ...typography.metricStatLg,
  },
  bpmUnit: {
    ...typography.captionBold,
    fontSize: 14,
  },
  liveRightBadges: {
    alignItems: 'flex-end',
    gap: 6,
  },
  peakLabel: {
    ...typography.captionBold,
  },
  metricStrip: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricTile: {
    flex: 1,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm,
    alignItems: 'center',
    gap: 2,
  },
  metricTileLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  metricTileVal: {
    ...typography.captionBold,
    fontSize: 14,
  },
  highlights: {
    gap: spacing.sm,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
  highlightTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  highlightSub: {
    ...typography.captionLabel,
  },
  actions: {
    gap: spacing.md,
  },
  securityNote: {
    ...typography.captionLabel,
    textAlign: 'center',
    fontSize: 11,
  },
});
