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
  PillChip,
  StackHeader,
} from '../../components/AppPrimitives';
import { OnboardingState } from '../../types/navigation';

interface OnboardingStep1Props {
  state: OnboardingState;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function OnboardingStep1Screen({
  state,
  onChange,
  onBack,
  onNext,
}: OnboardingStep1Props) {
  const { colors } = useTheme();

  const heightMeters = state.heightCm / 100;
  const bmi = Number((state.weightKg / (heightMeters * heightMeters)).toFixed(1));
  const tanakaHr = Math.round(208 - 0.7 * state.age);
  const classicHr = 220 - state.age;

  const formattedHeight =
    state.unitSystem === 'Metric'
      ? `${state.heightCm} cm`
      : `${Math.floor(state.heightCm / 30.48)}'${Math.round((state.heightCm % 30.48) / 2.54)}"`;

  const formattedWeight =
    state.unitSystem === 'Metric'
      ? `${state.weightKg.toFixed(1)} kg`
      : `${(state.weightKg * 2.20462).toFixed(1)} lb`;

  const heightPct = Math.min(100, Math.max(15, ((state.heightCm - 150) / 60) * 100));
  const weightPct = Math.min(100, Math.max(15, ((state.weightKg - 50) / 80) * 100));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Onboarding Step 1"
        subtitle="Biometric Engine"
        step={1}
        totalSteps={5}
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headingBlock}>
          <BadgePill label="PERSONAL BASELINE" tone="orchid" />
          <Text style={[styles.headline, { color: colors.textPrimary }]}>
            Let&apos;s dial in your baseline metrics.
          </Text>
          <Text style={[styles.subhead, { color: colors.textMuted }]}>
            These biometrics calibrate heart-rate zones, collision readiness, and load-to-bodyweight targets.
          </Text>
        </View>

        <GradientCard style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            BIOLOGICAL SEX
          </Text>
          <View style={styles.pillRow}>
            {(['Male', 'Female', 'Other'] as const).map((option) => (
              <PillChip
                key={option}
                label={option}
                selected={state.sex === option}
                onPress={() => onChange({ sex: option })}
              />
            ))}
          </View>
        </GradientCard>

        <GradientCard style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                CHRONOLOGICAL AGE
              </Text>
              <Text style={[styles.bigStat, { color: colors.textPrimary }]}>
                {state.age} <Text style={{ fontSize: 16, color: colors.textMuted }}>Years</Text>
              </Text>
            </View>
            <View style={styles.stepperGroup}>
              <TouchableOpacity
                onPress={() => onChange({ age: Math.max(14, state.age - 1) })}
                style={[styles.stepBtn, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}
              >
                <Text style={[styles.stepBtnText, { color: colors.textPrimary }]}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onChange({ age: Math.min(60, state.age + 1) })}
                style={[styles.stepBtn, { backgroundColor: colors.accentPrimary }]}
              >
                <Text style={[styles.stepBtnText, { color: colors.textOnAccent }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </GradientCard>

        <View style={styles.unitHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            BODY METRICS
          </Text>
          <View style={styles.pillRow}>
            <PillChip
              label="Metric (cm / kg)"
              selected={state.unitSystem === 'Metric'}
              onPress={() => onChange({ unitSystem: 'Metric' })}
            />
            <PillChip
              label="Imperial (ft / lb)"
              selected={state.unitSystem === 'Imperial'}
              onPress={() => onChange({ unitSystem: 'Imperial' })}
            />
          </View>
        </View>

        <View style={styles.twinRow}>
          <GradientCard style={styles.twinCard}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>HEIGHT</Text>
            <Text style={[styles.twinStat, { color: colors.textPrimary }]}>{formattedHeight}</Text>
            <View style={[styles.gaugeTrack, { backgroundColor: colors.bgInner }]}>
              <View
                style={[
                  styles.gaugeFill,
                  { width: `${heightPct}%`, backgroundColor: colors.accentPrimary },
                ]}
              />
            </View>
            <View style={styles.twinBtns}>
              <TouchableOpacity
                onPress={() => onChange({ heightCm: Math.max(150, state.heightCm - 1) })}
                style={[styles.miniBtn, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}
              >
                <Text style={[styles.miniBtnText, { color: colors.textPrimary }]}>−1 cm</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onChange({ heightCm: Math.min(215, state.heightCm + 1) })}
                style={[styles.miniBtn, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}
              >
                <Text style={[styles.miniBtnText, { color: colors.accentPrimary }]}>+1 cm</Text>
              </TouchableOpacity>
            </View>
          </GradientCard>

          <GradientCard style={styles.twinCard}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>WEIGHT</Text>
            <Text style={[styles.twinStat, { color: colors.textPrimary }]}>{formattedWeight}</Text>
            <View style={[styles.gaugeTrack, { backgroundColor: colors.bgInner }]}>
              <View
                style={[
                  styles.gaugeFill,
                  { width: `${weightPct}%`, backgroundColor: colors.accentSecondary },
                ]}
              />
            </View>
            <View style={styles.twinBtns}>
              <TouchableOpacity
                onPress={() =>
                  onChange({ weightKg: Math.max(50, Number((state.weightKg - 0.5).toFixed(1))) })
                }
                style={[styles.miniBtn, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}
              >
                <Text style={[styles.miniBtnText, { color: colors.textPrimary }]}>−0.5</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  onChange({ weightKg: Math.min(140, Number((state.weightKg + 0.5).toFixed(1))) })
                }
                style={[styles.miniBtn, { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle }]}
              >
                <Text style={[styles.miniBtnText, { color: colors.accentPrimary }]}>+0.5</Text>
              </TouchableOpacity>
            </View>
          </GradientCard>
        </View>

        <View style={styles.twinRow}>
          <GradientCard highlightBorder style={styles.twinCard}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>LIVE BMI</Text>
            <Text style={[styles.computedStat, { color: colors.accentPrimary }]}>{bmi}</Text>
            <BadgePill label="Rugby Power Profile" tone="connected" />
          </GradientCard>

          <GradientCard style={styles.twinCard}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>EST. MAX HR</Text>
            <Text style={[styles.computedStat, { color: colors.textPrimary }]}>
              {tanakaHr} <Text style={{ fontSize: 13, color: colors.textMuted }}>BPM</Text>
            </Text>
            <Text style={[styles.hrFormula, { color: colors.textMuted }]}>
              Tanaka calibrated ({classicHr} alt)
            </Text>
          </GradientCard>
        </View>

        <AppButton
          label="Continue to Position & Rugby Focus  →"
          onPress={onNext}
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
  headingBlock: {
    gap: spacing.sm,
  },
  headline: {
    ...typography.displayBoldMobile,
  },
  subhead: {
    ...typography.bodyRegular,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bigStat: {
    ...typography.displayBoldMobile,
    marginTop: 4,
  },
  stepperGroup: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 22,
    fontWeight: '700',
  },
  unitHeader: {
    gap: spacing.sm,
  },
  twinRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  twinCard: {
    flex: 1,
    gap: spacing.sm,
  },
  twinStat: {
    ...typography.metricBold,
    fontSize: 22,
  },
  gaugeTrack: {
    height: 6,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: 6,
    borderRadius: radii.pill,
  },
  twinBtns: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  miniBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingVertical: 6,
    alignItems: 'center',
  },
  miniBtnText: {
    ...typography.captionBold,
  },
  computedStat: {
    ...typography.metricBold,
    fontSize: 26,
  },
  hrFormula: {
    ...typography.captionLabel,
    fontSize: 11,
  },
});
