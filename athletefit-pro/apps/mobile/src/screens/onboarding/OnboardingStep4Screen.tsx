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
import { toggleWearableConnection } from '@athletefit/database';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../../components/AppPrimitives';
import { OnboardingState } from '../../types/navigation';

interface OnboardingStep4Props {
  userId: string | null;
  state: OnboardingState;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onNext: () => void;
}

const PROVIDERS = [
  {
    key: 'apple_health' as const,
    name: 'Apple Health',
    detail: 'Apple Watch Ultra • Heart Rate, VO2 & HRV',
  },
  {
    key: 'whoop' as const,
    name: 'WHOOP API',
    detail: 'WHOOP 4.0 • Strain, Sleep & HRV Recovery',
  },
  {
    key: 'garmin' as const,
    name: 'Garmin Connect IQ',
    detail: 'Pitch GPS, High-Speed Running & Sprint Telemetry',
  },
  {
    key: 'health_connect' as const,
    name: 'Android Health Connect',
    detail: 'Cross-device steps, sleep & heart telemetry',
  },
  {
    key: 'fitbit' as const,
    name: 'Fitbit API',
    detail: 'Resting heart rate & nightly sleep stages',
  },
];

export function OnboardingStep4Screen({
  userId,
  state,
  onChange,
  onBack,
  onNext,
}: OnboardingStep4Props) {
  const { colors } = useTheme();

  const handleToggleProvider = async (
    providerKey: (typeof PROVIDERS)[number]['key'],
    providerName: string
  ) => {
    const isConnected = state.connectedWearables.includes(providerName);
    const next = isConnected
      ? state.connectedWearables.filter((w) => w !== providerName)
      : [...state.connectedWearables, providerName];
    onChange({ connectedWearables: next });

    if (userId) {
      await toggleWearableConnection(supabase, userId, providerKey, !isConnected).catch(() => {});
    }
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
            Toggle wearable providers to persist active sensor connections directly in Supabase wearable_connections.
          </Text>
        </View>

        <View style={styles.providersList}>
          {PROVIDERS.map((provider) => {
            const connected = state.connectedWearables.includes(provider.name);
            return (
              <GradientCard
                key={provider.key}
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
                  </View>

                  <TouchableOpacity
                    onPress={() => handleToggleProvider(provider.key, provider.name)}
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
