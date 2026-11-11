import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../components/AppPrimitives';

interface CoachMobileTabsProps {
  onLogOut: () => void;
}

const PITCH_SQUAD = [
  { name: 'Eliya Sofea', pos: 'Fly-half (#10)', readiness: '88%', load: 'Optimal' },
  { name: 'Marcus Vance', pos: 'Openside (#7)', readiness: '79%', load: 'High HSR' },
  { name: 'Liam Kalu', pos: 'Tighthead (#3)', readiness: '91%', load: 'Primed' },
];

export function CoachMobileTabs({ onLogOut }: CoachMobileTabsProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Pitch-Side Console"
        subtitle="Harlequins RFC • Live Node A"
        rightSlot={<BadgePill label="Coach Live" tone="connected" dot />}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <GradientCard highlightBorder style={styles.card}>
          <BadgePill label="GPS RTK FIX 0.02M • ANT+ UWB" tone="lime" dot />
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            MD-3 Match Preparation Squad View
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            All live athlete telemetry pods connected. Tap below to switch back to athlete auth or mobile workflow.
          </Text>
        </GradientCard>

        {PITCH_SQUAD.map((player) => (
          <View
            key={player.name}
            style={[
              styles.playerRow,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <View>
              <Text style={[styles.playerName, { color: colors.textPrimary }]}>
                {player.name}
              </Text>
              <Text style={[styles.playerPos, { color: colors.textMuted }]}>
                {player.pos}
              </Text>
            </View>
            <View style={styles.playerRight}>
              <Text style={[styles.playerScore, { color: colors.accentPrimary }]}>
                {player.readiness}
              </Text>
              <Text style={[styles.playerLoad, { color: colors.statusConnected }]}>
                {player.load}
              </Text>
            </View>
          </View>
        ))}

        <AppButton label="Return to Auth Gateway" onPress={onLogOut} variant="secondary" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    gap: spacing.sm,
  },
  title: {
    ...typography.heading1,
    fontSize: 20,
  },
  sub: {
    ...typography.captionLabel,
    lineHeight: 18,
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  playerName: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  playerPos: {
    ...typography.captionLabel,
  },
  playerRight: {
    alignItems: 'flex-end',
  },
  playerScore: {
    ...typography.metricBold,
  },
  playerLoad: {
    ...typography.micro,
  },
});
