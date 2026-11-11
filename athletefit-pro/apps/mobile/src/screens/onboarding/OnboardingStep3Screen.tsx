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

interface OnboardingStep3Props {
  state: OnboardingState;
  onChange: (patch: Partial<OnboardingState>) => void;
  onBack: () => void;
  onNext: () => void;
}

const EQUIPMENT_LIST = [
  { name: 'Barbell & Bumper Plates', tag: 'Posterior Chain' },
  { name: 'Dumbbells & Kettlebells', tag: 'Unilateral Power' },
  { name: 'Pull-up Bar & Dip Station', tag: 'Upper Body' },
  { name: 'Heavy Sled / Prowler', tag: 'Rugby Core' },
  { name: 'Full Commercial Gym Machines', tag: 'Hypertrophy' },
  { name: 'Resistance & Floss Bands', tag: 'Mobility & Neck' },
];

const MATCH_DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'];

const VOLUME_OPTIONS = [
  { days: 2, label: 'Light Volume 2 Days' },
  { days: 3, label: 'Moderate 3 Days' },
  { days: 4, label: 'Optimal 4 Days' },
  { days: 5, label: 'High-Volume 5+ Days' },
];

const MICROCYCLE_SPLIT = [
  { code: 'MD-4', focus: 'Heavy Load & Capacity', tone: 'violet' as const },
  { code: 'MD-3', focus: 'Power & Sprint Velocity', tone: 'lime' as const },
  { code: 'MD-2', focus: 'Volume Taper & CNS Reset', tone: 'orchid' as const },
  { code: 'MD-1', focus: "Captain's Run & Primer", tone: 'neutral' as const },
  { code: 'MD', focus: 'MATCH DAY FIXTURE', tone: 'connected' as const },
  { code: 'MD+1', focus: 'Recovery Flush & Mobility', tone: 'neutral' as const },
];

export function OnboardingStep3Screen({
  state,
  onChange,
  onBack,
  onNext,
}: OnboardingStep3Props) {
  const { colors } = useTheme();

  const toggleEquipment = (item: string) => {
    const exists = state.equipment.includes(item);
    const next = exists
      ? state.equipment.filter((e) => e !== item)
      : [...state.equipment, item];
    onChange({ equipment: next });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Equipment & Split"
        subtitle="Match-Week Schedule"
        step={3}
        totalSteps={5}
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={[styles.headline, { color: colors.textPrimary }]}>
            Equipment &amp; Match-Week Split
          </Text>
          <GradientCard highlightBorder style={styles.bannerCard}>
            <BadgePill label="Gear-Adaptive Engine" tone="lime" dot />
            <Text style={[styles.bannerDesc, { color: colors.textMuted }]}>
              Exercises automatically swap between barbells, sleds, and bands based on your pitch &amp; gym inventory.
            </Text>
          </GradientCard>
        </View>

        <View style={styles.block}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
              AVAILABLE EQUIPMENT INVENTORY
            </Text>
            <BadgePill label={`${state.equipment.length} Selected`} tone="orchid" />
          </View>

          {EQUIPMENT_LIST.map((item) => {
            const active = state.equipment.includes(item.name);
            return (
              <TouchableOpacity
                key={item.name}
                onPress={() => toggleEquipment(item.name)}
                style={[
                  styles.equipRow,
                  {
                    backgroundColor: active ? colors.bgElevated : colors.bgSurface,
                    borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.equipInfo}>
                  <Text style={[styles.equipName, { color: colors.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.equipTag, { color: colors.textMuted }]}>{item.tag}</Text>
                </View>
                <View
                  style={[
                    styles.checkBox,
                    {
                      backgroundColor: active ? colors.accentPrimary : colors.bgInner,
                      borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? colors.textOnAccent : 'transparent',
                      fontWeight: '800',
                      fontSize: 12,
                    }}
                  >
                    ✓
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <GradientCard style={styles.block}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
              PRIMARY MATCH DAY (FIXTURE)
            </Text>
            <BadgePill label="Kickoff 15:00 BST" tone="connected" />
          </View>
          <Text style={[styles.fixtureText, { color: colors.textPrimary }]}>
            {state.matchDay === 'Sat' ? 'Saturday, Oct 28' : `${state.matchDay} Fixture Window`}
          </Text>
          <View style={styles.pillRow}>
            {MATCH_DAYS.map((day) => (
              <PillChip
                key={day}
                label={day}
                selected={state.matchDay === day}
                onPress={() => onChange({ matchDay: day })}
              />
            ))}
          </View>
        </GradientCard>

        <GradientCard style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            TRAINING VOLUME CALIBRATION
          </Text>
          <View style={styles.pillRow}>
            {VOLUME_OPTIONS.map((opt) => (
              <PillChip
                key={opt.days}
                label={opt.label}
                selected={state.weeklyFrequency === opt.days}
                onPress={() => onChange({ weeklyFrequency: opt.days })}
              />
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.textMuted, marginTop: spacing.sm }]}>
            CALIBRATED MICROCYCLE SPLIT
          </Text>
          <View style={styles.splitGrid}>
            {MICROCYCLE_SPLIT.map((slot) => (
              <View
                key={slot.code}
                style={[
                  styles.splitItem,
                  { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
                ]}
              >
                <BadgePill label={slot.code} tone={slot.tone} />
                <Text style={[styles.splitFocus, { color: colors.textPrimary }]}>
                  {slot.focus}
                </Text>
              </View>
            ))}
          </View>
        </GradientCard>

        <GradientCard style={styles.block}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
            TARGET WORKOUT DURATION
          </Text>
          <View style={styles.pillRow}>
            {['20–30 min', '45 min', '60+ min'].map((dur) => (
              <PillChip
                key={dur}
                label={dur}
                selected={state.sessionDuration === dur}
                onPress={() => onChange({ sessionDuration: dur })}
              />
            ))}
          </View>
        </GradientCard>

        <AppButton label="Continue to Wearable Sync  →" onPress={onNext} variant="primary" />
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
    gap: spacing.md,
  },
  headline: {
    ...typography.displayBoldMobile,
  },
  bannerCard: {
    gap: spacing.sm,
  },
  bannerDesc: {
    ...typography.captionLabel,
    lineHeight: 18,
  },
  block: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  equipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  equipInfo: {
    flex: 1,
    gap: 2,
  },
  equipName: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  equipTag: {
    ...typography.captionLabel,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fixtureText: {
    ...typography.heading2,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  splitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  splitItem: {
    width: '48%',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm,
    gap: 6,
  },
  splitFocus: {
    ...typography.captionBold,
    fontSize: 12,
  },
});
