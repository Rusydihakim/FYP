import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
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
import { OnboardingState } from '../../types/navigation';

interface OnboardingStep5Props {
  state: OnboardingState;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onGeneratePlan: () => void;
}

const CALIBRATION_CHECKS = [
  'Positional Load Engine locked to Rugby Backline / Forward splits',
  'Match-Week taper & Bronco VO2 thresholds computed',
  'Sensors Synced (3/3) • Telemetry Latency: 14ms',
];

export function OnboardingStep5Screen({
  state,
  onChange,
  onBack,
  onGeneratePlan,
}: OnboardingStep5Props) {
  const { colors } = useTheme();
  const codeChars = state.coachCode.padEnd(6, ' ').slice(0, 6).split('');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Coach Link & Setup"
        subtitle="Final Calibration"
        step={5}
        totalSteps={5}
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={[styles.headline, { color: colors.textPrimary }]}>
            Training with a Rugby Coach?
          </Text>
          <Text style={[styles.subhead, { color: colors.textMuted }]}>
            Link your squad invite code to sync daily S&amp;C programming, GPS load alerts, and video cues.
          </Text>
        </View>

        <GradientCard style={styles.codeCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
              COACH INVITE CODE
            </Text>
            <BadgePill label="Verified Club Invite" tone="connected" dot />
          </View>

          <View style={styles.codeBoxesRow}>
            {codeChars.map((ch, idx) => (
              <View
                key={`${idx}-${ch}`}
                style={[
                  styles.codeBox,
                  {
                    backgroundColor: colors.bgInner,
                    borderColor: state.independentMode
                      ? colors.borderSubtle
                      : colors.accentPrimary,
                  },
                ]}
              >
                <Text style={[styles.codeChar, { color: colors.textPrimary }]}>
                  {ch}
                </Text>
              </View>
            ))}
          </View>

          <TextInput
            value={state.coachCode}
            onChangeText={(txt) => onChange({ coachCode: txt.toUpperCase().slice(0, 6) })}
            editable={!state.independentMode}
            placeholder="ATH892"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.codeInput,
              {
                backgroundColor: colors.bgInner,
                borderColor: colors.borderSubtle,
                color: colors.textPrimary,
                opacity: state.independentMode ? 0.45 : 1,
              },
            ]}
          />

          {!state.independentMode ? (
            <View
              style={[
                styles.coachPreview,
                { backgroundColor: colors.bgInner, borderColor: colors.accentSecondary },
              ]}
            >
              <View style={[styles.coachAvatar, { backgroundColor: colors.accentTertiary }]}>
                <Text style={[styles.coachInitials, { color: '#FFFFFF' }]}>ZG</Text>
              </View>
              <View style={styles.coachInfo}>
                <Text style={[styles.coachName, { color: colors.textPrimary }]}>
                  Coach Zarif Ghazzi ✓
                </Text>
                <Text style={[styles.coachRole, { color: colors.textMuted }]}>
                  Head of Rugby S&amp;C • Premier Division 1st XV
                </Text>
              </View>
            </View>
          ) : null}
        </GradientCard>

        <GradientCard style={styles.toggleCard}>
          <View style={styles.rowBetween}>
            <View style={styles.toggleTextCol}>
              <Text style={[styles.toggleTitle, { color: colors.textPrimary }]}>
                I train independently
              </Text>
              <Text style={[styles.toggleSub, { color: colors.textMuted }]}>
                Use AthleteFit Rugby AI Coach autonomously
              </Text>
            </View>
            <Switch
              value={state.independentMode}
              onValueChange={(val) => onChange({ independentMode: val })}
              trackColor={{ false: colors.borderSubtle, true: colors.accentPrimary }}
              thumbColor={colors.textOnAccent}
            />
          </View>
        </GradientCard>

        <GradientCard highlightBorder style={styles.engineCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.engineTitle, { color: colors.textPrimary }]}>
              AI Calibration Engine
            </Text>
            <BadgePill label="Engine Armed" tone="lime" dot />
          </View>
          <View style={styles.checkList}>
            {CALIBRATION_CHECKS.map((line) => (
              <View key={line} style={styles.checkRow}>
                <Text style={[styles.checkMark, { color: colors.statusConnected }]}>✓</Text>
                <Text style={[styles.checkText, { color: colors.textMuted }]}>{line}</Text>
              </View>
            ))}
          </View>
        </GradientCard>

        <AppButton
          label="GENERATE MY RUGBY PLAN  🚀"
          onPress={onGeneratePlan}
          variant="primary"
        />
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
  codeCard: {
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  codeBoxesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  codeBox: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeChar: {
    ...typography.metricBold,
  },
  codeInput: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },
  coachPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  coachAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachInitials: {
    ...typography.captionBold,
    fontSize: 15,
  },
  coachInfo: {
    flex: 1,
    gap: 2,
  },
  coachName: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  coachRole: {
    ...typography.captionLabel,
  },
  toggleCard: {
    padding: spacing.md,
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  toggleSub: {
    ...typography.captionLabel,
  },
  engineCard: {
    gap: spacing.md,
  },
  engineTitle: {
    ...typography.heading2,
  },
  checkList: {
    gap: spacing.sm,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  checkMark: {
    fontWeight: '800',
    fontSize: 14,
  },
  checkText: {
    ...typography.captionLabel,
    flex: 1,
    lineHeight: 18,
  },
});
