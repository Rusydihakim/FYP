import React, { useEffect, useState } from 'react';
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
import { verifyClubInviteCode } from '@athletefit/database';
import { supabase } from '../../lib/supabase';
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
  saving?: boolean;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onGeneratePlan: () => void;
}

const CALIBRATION_CHECKS = [
  'Positional Load Engine configured for Rugby Union',
  'Match-Week taper & Bronco VO2 thresholds computed',
  'Athlete biometrics & club membership saved to Supabase',
];

export function OnboardingStep5Screen({
  state,
  saving = false,
  onChange,
  onBack,
  onGeneratePlan,
}: OnboardingStep5Props) {
  const { colors } = useTheme();
  const [verifiedClub, setVerifiedClub] = useState<{
    organizationName: string;
    coachName: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function lookupCode() {
      if (state.independentMode || state.coachCode.trim().length < 4) {
        setVerifiedClub(null);
        return;
      }
      const res = await verifyClubInviteCode(supabase, state.coachCode);
      if (active) {
        setVerifiedClub(
          res ? { organizationName: res.organizationName, coachName: res.coachName } : null
        );
      }
    }
    lookupCode().catch(() => {});
    return () => {
      active = false;
    };
  }, [state.coachCode, state.independentMode]);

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
            Enter your club invite code (e.g. HARLEQ2026) to look up your organization directly in PostgreSQL.
          </Text>
        </View>

        <GradientCard style={styles.codeCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
              CLUB INVITE CODE
            </Text>
            <BadgePill
              label={verifiedClub ? 'Verified in DB' : 'Optional Link'}
              tone={verifiedClub ? 'connected' : 'neutral'}
              dot={Boolean(verifiedClub)}
            />
          </View>

          <TextInput
            value={state.coachCode}
            onChangeText={(txt) => onChange({ coachCode: txt.toUpperCase().slice(0, 12) })}
            editable={!state.independentMode}
            placeholder="HARLEQ2026"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.codeInput,
              {
                backgroundColor: colors.bgInner,
                borderColor: verifiedClub ? colors.accentPrimary : colors.borderSubtle,
                color: colors.textPrimary,
                opacity: state.independentMode ? 0.45 : 1,
              },
            ]}
          />

          {!state.independentMode && verifiedClub ? (
            <View
              style={[
                styles.coachPreview,
                { backgroundColor: colors.bgInner, borderColor: colors.accentSecondary },
              ]}
            >
              <View style={[styles.coachAvatar, { backgroundColor: colors.accentTertiary }]}>
                <Text style={[styles.coachInitials, { color: '#FFFFFF' }]}>
                  {verifiedClub.coachName.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={styles.coachInfo}>
                <Text style={[styles.coachName, { color: colors.textPrimary }]}>
                  {verifiedClub.coachName} ✓
                </Text>
                <Text style={[styles.coachRole, { color: colors.textMuted }]}>
                  {verifiedClub.organizationName}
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
            <BadgePill label="Ready to Save" tone="lime" dot />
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
          label={saving ? 'Saving Onboarding to Supabase...' : 'SAVE & OPEN DASHBOARD  🚀'}
          disabled={saving}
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
  codeInput: {
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.5,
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
