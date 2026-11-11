import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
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
  PillChip,
} from '../../components/AppPrimitives';
import { OnboardingState } from '../../types/navigation';

interface ProfileScreenProps {
  onboardingState: OnboardingState;
  onLogOut: () => void;
  onReplayOnboarding: () => void;
}

export function ProfileScreen({
  onboardingState,
  onLogOut,
  onReplayOnboarding,
}: ProfileScreenProps) {
  const { colors, mode, setMode } = useTheme();
  const [neckGuardrail, setNeckGuardrail] = useState(true);
  const [hapticTimers, setHapticTimers] = useState(true);
  const [recalibratedToast, setRecalibratedToast] = useState(false);

  const bmi = Number(
    (
      onboardingState.weightKg /
      Math.pow(onboardingState.heightCm / 100, 2)
    ).toFixed(1)
  );

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <GradientCard highlightBorder style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View
            style={[
              styles.avatarRing,
              {
                backgroundColor: colors.bgInner,
                borderColor: colors.accentPrimary,
              },
            ]}
          >
            <Text style={[styles.avatarInitials, { color: colors.accentPrimary }]}>
              ES
            </Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={[styles.nameTitle, { color: colors.textPrimary }]}>
              Eliya Sofea ✓
            </Text>
            <Text style={[styles.roleText, { color: colors.textMuted }]}>
              {onboardingState.subPosition} • {onboardingState.positionUnit}
            </Text>
            <BadgePill label="🔥 18-Day Streak • Match-Week Peaking" tone="lime" />
          </View>
        </View>

        <View
          style={[
            styles.statSummaryBar,
            { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.statSummaryText, { color: colors.textPrimary }]}>
            48 Workouts Completed  •  12 Matches Logged
          </Text>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Biometric Telemetry
          </Text>
          <TouchableOpacity onPress={() => setRecalibratedToast(true)}>
            <Text style={[styles.actionLink, { color: colors.accentPrimary }]}>
              {recalibratedToast ? '✓ Baseline Recalibrated' : 'Recalibrate Baseline'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bioGrid}>
          {[
            { label: 'Age', value: `${onboardingState.age}` },
            { label: 'Height', value: `${onboardingState.heightCm} cm` },
            { label: 'Weight', value: `${onboardingState.weightKg.toFixed(1)} kg` },
            { label: 'BMI Profile', value: `${bmi}` },
          ].map((item) => (
            <View
              key={item.label}
              style={[
                styles.bioTile,
                { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.bioLabel, { color: colors.textMuted }]}>
                {item.label}
              </Text>
              <Text style={[styles.bioVal, { color: colors.textPrimary }]}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Training Environment
            </Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
              {onboardingState.equipment.length} Items Configured • Standard Split (
              {onboardingState.weeklyFrequency} Days)
            </Text>
          </View>
          <TouchableOpacity onPress={onReplayOnboarding}>
            <Text style={[styles.actionLink, { color: colors.accentSecondary }]}>
              Edit Setup
            </Text>
          </TouchableOpacity>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Telemetry Sensors &amp; Wearables
        </Text>
        {[
          { name: 'Apple Watch Ultra', status: 'Synced 2m ago', tone: 'connected' as const },
          { name: 'WHOOP 4.0 API', status: 'Active OAuth', tone: 'orchid' as const },
          { name: 'Garmin Connect IQ', status: 'Sync IQ Ready', tone: 'violet' as const },
        ].map((device) => (
          <View
            key={device.name}
            style={[
              styles.deviceRow,
              { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
            ]}
          >
            <Text style={[styles.deviceName, { color: colors.textPrimary }]}>
              {device.name}
            </Text>
            <BadgePill label={device.status} tone={device.tone} dot />
          </View>
        ))}
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Rugby Club &amp; Coaching
        </Text>
        <Text style={[styles.clubLine, { color: colors.textMuted }]}>
          Harlequins RFC • Coach Zarif Ghazzi • Invite Code{' '}
          <Text style={{ color: colors.accentPrimary, fontWeight: '700' }}>
            {onboardingState.coachCode}
          </Text>
        </Text>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          System Preferences
        </Text>

        <View style={styles.themeRow}>
          <Text style={[styles.prefLabel, { color: colors.textMuted }]}>
            Color Theme Mode
          </Text>
          <View style={styles.pillRow}>
            <PillChip
              label="Dark Night Indigo"
              selected={mode === 'dark'}
              onPress={() => setMode('dark')}
            />
            <PillChip
              label="Light Orchid"
              selected={mode === 'light'}
              onPress={() => setMode('light')}
            />
          </View>
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={[styles.switchTitle, { color: colors.textPrimary }]}>
              Neck &amp; Concussion Safety Guardrail
            </Text>
            <Text style={[styles.switchSub, { color: colors.textMuted }]}>
              Enforce isometric warm-up checks prior to contact lifts
            </Text>
          </View>
          <Switch
            value={neckGuardrail}
            onValueChange={setNeckGuardrail}
            trackColor={{ false: colors.borderSubtle, true: colors.accentPrimary }}
            thumbColor={colors.textOnAccent}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={[styles.switchTitle, { color: colors.textPrimary }]}>
              Haptic Rest &amp; Sprint Timers
            </Text>
            <Text style={[styles.switchSub, { color: colors.textMuted }]}>
              Vibrate watch &amp; phone on repeat sprint countdown
            </Text>
          </View>
          <Switch
            value={hapticTimers}
            onValueChange={setHapticTimers}
            trackColor={{ false: colors.borderSubtle, true: colors.accentPrimary }}
            thumbColor={colors.textOnAccent}
          />
        </View>

        <BadgePill label="HIPAA Biometric Vault Enabled" tone="connected" dot />
      </GradientCard>

      <AppButton
        label="Log Out of AthleteFit"
        onPress={onLogOut}
        variant="danger"
      />
      <Text style={[styles.versionFooter, { color: colors.textMuted }]}>
        AthleteFit Pro Mobile • Gradient 04 v2.4.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  heroCard: {
    gap: spacing.md,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    ...typography.heading1,
  },
  heroInfo: {
    flex: 1,
    gap: 5,
  },
  nameTitle: {
    ...typography.heading1,
    fontSize: 22,
  },
  roleText: {
    ...typography.captionLabel,
  },
  statSummaryBar: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm,
    alignItems: 'center',
  },
  statSummaryText: {
    ...typography.captionBold,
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
  sectionSub: {
    ...typography.captionLabel,
    marginTop: 2,
  },
  actionLink: {
    ...typography.captionBold,
  },
  bioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  bioTile: {
    width: '48.5%',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 2,
  },
  bioLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  bioVal: {
    ...typography.metricBold,
  },
  deviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  deviceName: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
  clubLine: {
    ...typography.bodyRegular,
    fontSize: 14,
  },
  themeRow: {
    gap: 8,
  },
  prefLabel: {
    ...typography.micro,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  switchCopy: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
  switchSub: {
    ...typography.captionLabel,
  },
  versionFooter: {
    ...typography.captionLabel,
    textAlign: 'center',
    fontSize: 11,
  },
});
