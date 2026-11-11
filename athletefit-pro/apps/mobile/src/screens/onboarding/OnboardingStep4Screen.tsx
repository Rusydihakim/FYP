import React from 'react';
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
import { OnboardingState } from '../../types/navigation';

interface OnboardingStep4Props {
  state: OnboardingState;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onNext: () => void;
}

const PROVIDERS = [
  {
    name: 'Apple Health',
    detail: 'Apple Watch Ultra • Heart Rate, VO2 & HRV',
    syncedNote: 'Synced 1m ago',
  },
  {
    name: 'WHOOP API',
    detail: 'WHOOP 4.0 • Strain, Sleep & HRV Recovery',
    syncedNote: 'Live OAuth Stream',
  },
  {
    name: 'Garmin Connect IQ',
    detail: 'Pitch GPS, High-Speed Running & Sprint Telemetry',
    syncedNote: 'ANT+ Bridge Ready',
  },
  {
    name: 'Android Health Connect',
    detail: 'Cross-device steps, sleep & heart telemetry',
    syncedNote: 'Ready to pair',
  },
  {
    name: 'Fitbit API',
    detail: 'Resting heart rate & nightly sleep stages',
    syncedNote: 'Cloud OAuth2',
  },
];

export function OnboardingStep4Screen({
  state,
  onChange,
  onBack,
  onNext,
}: OnboardingStep4Props) {
  const { colors } = useTheme();

  const toggleProvider = (providerName: string) => {
    const isConnected = state.connectedWearables.includes(providerName);
    const next = isConnected
      ? state.connectedWearables.filter((w) => w !== providerName)
      : [...state.connectedWearables, providerName];
    onChange({ connectedWearables: next });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Connect Wearables"
        subtitle="Sensors & Biometrics"
        step={4}
        totalSteps={5}
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={[styles.headline, { color: colors.textPrimary }]}>
            Connect Your Wearables
          </Text>
          <Text style={[styles.subhead, { color: colors.textMuted }]}>
            Stream live BLE heart rate, sprint GPS velocity, and overnight HRV directly into your rugby plan.
          </Text>
        </View>

        <GradientCard highlightBorder style={styles.liveCard}>
          <View style={styles.liveHeader}>
            <View>
              <Text style={[styles.overline, { color: colors.textMuted }]}>
                LIVE BLE TELEMETRY • APPLE WATCH ULTRA
              </Text>
              <Text style={[styles.liveBpm, { color: colors.textPrimary }]}>
                68 <Text style={{ fontSize: 16, color: colors.accentPrimary }}>BPM</Text>
              </Text>
            </View>
            <BadgePill label="Zone 1 (Recovery)" tone="connected" dot />
          </View>
          <PulseWaveGraphic accentColor={colors.statusConnected} />
        </GradientCard>

        <View style={styles.providersList}>
          {PROVIDERS.map((provider) => {
            const connected = state.connectedWearables.includes(provider.name);
            return (
              <GradientCard
                key={provider.name}
                highlightBorder={connected}
                style={styles.providerCard}
              >
                <View style={styles.providerRow}>
                  <View style={styles.providerInfo}>
                    <View style={styles.providerTop}>
                      <Text style={[styles.providerName, { color: colors.textPrimary }]}>
                        {provider.name}
                      </Text>
                      <BadgePill
                        label={connected ? 'Connected' : 'Standby'}
                        tone={connected ? 'connected' : 'neutral'}
                        dot={connected}
                      />
                    </View>
                    <Text style={[styles.providerDetail, { color: colors.textMuted }]}>
                      {provider.detail}
                    </Text>
                    <Text
                      style={[
                        styles.providerSync,
                        { color: connected ? colors.accentPrimary : colors.textMuted },
                      ]}
                    >
                      {provider.syncedNote}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => toggleProvider(provider.name)}
                    style={[
                      styles.connectBtn,
                      {
                        backgroundColor: connected
                          ? colors.bgInner
                          : colors.accentPrimary,
                        borderColor: connected
                          ? colors.borderSubtle
                          : colors.accentPrimary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.connectBtnText,
                        {
                          color: connected
                            ? colors.textPrimary
                            : colors.textOnAccent,
                        },
                      ]}
                    >
                      {connected ? 'Disconnect' : 'Connect'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </GradientCard>
            );
          })}
        </View>

        <View style={styles.actions}>
          <AppButton label="Continue to Coach Link  →" onPress={onNext} variant="primary" />
          <AppButton label="Skip for now" onPress={onNext} variant="ghost" />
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
  headerBlock: {
    gap: spacing.xs,
  },
  headline: {
    ...typography.displayBoldMobile,
  },
  subhead: {
    ...typography.bodyRegular,
  },
  liveCard: {
    gap: spacing.md,
  },
  liveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  overline: {
    ...typography.micro,
    letterSpacing: 0.7,
  },
  liveBpm: {
    ...typography.metricBold,
    fontSize: 30,
    marginTop: 2,
  },
  providersList: {
    gap: spacing.md,
  },
  providerCard: {
    padding: spacing.md,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  providerInfo: {
    flex: 1,
    gap: 4,
  },
  providerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  providerName: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  providerDetail: {
    ...typography.captionLabel,
  },
  providerSync: {
    ...typography.micro,
  },
  connectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  connectBtnText: {
    ...typography.captionBold,
  },
  actions: {
    gap: spacing.sm,
  },
});
