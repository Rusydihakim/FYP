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

interface OnboardingStep2Props {
  state: OnboardingState;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onNext: () => void;
}

const SPORTS: Array<{ name: OnboardingState['sport']; tag: string; enabled: boolean }> = [
  { name: 'Rugby', tag: 'Active Beta • Adapter Loaded', enabled: true },
  { name: 'Football', tag: 'Coming Soon', enabled: false },
  { name: 'Basketball', tag: 'Coming Soon', enabled: false },
];

const SUB_POSITIONS: Record<OnboardingState['positionUnit'], string[]> = {
  'Forwards Pack': ['Prop', 'Hooker', 'Lock', 'Back Row'],
  Backline: ['Halves', 'Center', 'Outside Back'],
};

const FOCUS_GOALS = [
  { title: 'Breakaway Acceleration & Top Speed', tag: 'Max Velocity 9.6 m/s' },
  { title: 'Scrum & Maul Dominance', tag: 'Horizontal Force Production' },
  { title: 'Tackle Power & Durability', tag: 'Collision & Neck Armor' },
  { title: '80-Minute Match Engine', tag: 'Bronco Anaerobic Repeatability' },
];

const EXPERIENCE_TIERS: Array<{
  tier: OnboardingState['experienceTier'];
  desc: string;
  badge?: string;
}> = [
  {
    tier: 'Club Amateur',
    desc: '1–2 match-prep lifts + weekend fixture focus',
  },
  {
    tier: 'University / Collegiate',
    desc: 'Structured 4-day microcycle with sprint exposure',
    badge: 'rugby.config.ts Active',
  },
  {
    tier: 'Semi-Pro / Representative',
    desc: 'Dual GPS telemetry, collision load & taper blocks',
  },
];

export function OnboardingStep2Screen({
  state,
  onChange,
  onBack,
  onNext,
}: OnboardingStep2Props) {
  const { colors } = useTheme();
  const availableSubs = SUB_POSITIONS[state.positionUnit];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Goal & Athletic Level"
        subtitle="Sport Selection & Position Profile"
        step={2}
        totalSteps={5}
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            SPORT ARCHITECTURE
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sportRow}>
            {SPORTS.map((item) => {
              const selected = state.sport === item.name;
              return (
                <TouchableOpacity
                  key={item.name}
                  disabled={!item.enabled}
                  onPress={() => onChange({ sport: item.name })}
                  style={[
                    styles.sportCard,
                    {
                      backgroundColor: colors.bgSurface,
                      borderColor: selected ? colors.accentPrimary : colors.borderSubtle,
                      opacity: item.enabled ? 1 : 0.55,
                    },
                  ]}
                >
                  <BadgePill
                    label={item.tag}
                    tone={item.enabled ? 'connected' : 'neutral'}
                  />
                  <Text style={[styles.sportName, { color: colors.textPrimary }]}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <GradientCard style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            PITCH POSITION UNIT
          </Text>
          <View style={styles.pillRow}>
            {(['Forwards Pack', 'Backline'] as const).map((unit) => (
              <PillChip
                key={unit}
                label={unit}
                selected={state.positionUnit === unit}
                onPress={() =>
                  onChange({
                    positionUnit: unit,
                    subPosition: SUB_POSITIONS[unit][0],
                  })
                }
              />
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.textMuted, marginTop: spacing.sm }]}>
            SUB-POSITION ROLE
          </Text>
          <View style={styles.pillRow}>
            {availableSubs.map((sub) => (
              <PillChip
                key={sub}
                label={sub}
                selected={state.subPosition === sub}
                onPress={() => onChange({ subPosition: sub })}
              />
            ))}
          </View>
        </GradientCard>

        <View style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            PRIMARY PERFORMANCE FOCUS
          </Text>
          {FOCUS_GOALS.map((goal) => {
            const active = state.focusGoal === goal.title;
            return (
              <TouchableOpacity
                key={goal.title}
                onPress={() => onChange({ focusGoal: goal.title })}
                style={[
                  styles.focusCard,
                  {
                    backgroundColor: active ? colors.bgElevated : colors.bgSurface,
                    borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.focusText}>
                  <Text style={[styles.focusTitle, { color: colors.textPrimary }]}>
                    {goal.title}
                  </Text>
                  <Text style={[styles.focusTag, { color: colors.accentSecondary }]}>
                    {goal.tag}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radioDot,
                    {
                      borderColor: active ? colors.accentPrimary : colors.textMuted,
                      backgroundColor: active ? colors.accentPrimary : 'transparent',
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            ATHLETIC EXPERIENCE TIER
          </Text>
          {EXPERIENCE_TIERS.map((item) => {
            const active = state.experienceTier === item.tier;
            return (
              <TouchableOpacity
                key={item.tier}
                onPress={() => onChange({ experienceTier: item.tier })}
                style={[
                  styles.focusCard,
                  {
                    backgroundColor: active ? colors.bgElevated : colors.bgSurface,
                    borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.focusText}>
                  <View style={styles.tierRow}>
                    <Text style={[styles.focusTitle, { color: colors.textPrimary }]}>
                      {item.tier}
                    </Text>
                    {item.badge ? <BadgePill label={item.badge} tone="lime" /> : null}
                  </View>
                  <Text style={[styles.tierDesc, { color: colors.textMuted }]}>
                    {item.desc}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <AppButton
          label="Continue to Equipment & Schedule Split  →"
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
  block: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  sportRow: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  sportCard: {
    width: 196,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  sportName: {
    ...typography.heading2,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  focusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  focusText: {
    flex: 1,
    gap: 4,
  },
  focusTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  focusTag: {
    ...typography.captionBold,
  },
  radioDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  tierDesc: {
    ...typography.captionLabel,
  },
});
