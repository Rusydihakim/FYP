import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import {
  getCoachOrganizationContext,
  type OrganizationSummary,
  type RosterAthleteRow,
} from '@athletefit/database';
import { supabase } from '../lib/supabase';
import { useTheme } from '../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../components/AppPrimitives';

interface CoachMobileTabsProps {
  userId: string;
  onLogOut: () => void;
}

export function CoachMobileTabs({ userId, onLogOut }: CoachMobileTabsProps) {
  const { colors } = useTheme();
  const [organization, setOrganization] = useState<OrganizationSummary | null>(null);
  const [roster, setRoster] = useState<RosterAthleteRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const ctx = await getCoachOrganizationContext(supabase, userId);
        if (!active) return;
        setOrganization(ctx.organization);
        setRoster(ctx.roster);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Pitch-Side Console"
        subtitle={organization ? `${organization.name} • Live DB` : 'Club Command'}
        rightSlot={<BadgePill label="Coach Live" tone="connected" dot />}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        <GradientCard highlightBorder style={styles.card}>
          <BadgePill
            label={
              organization
                ? `INVITE CODE: ${organization.inviteCode}`
                : 'SUPABASE CONNECTED'
            }
            tone="lime"
            dot
          />
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Squad Match Readiness Overview ({roster.length})
          </Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>
            Live roster, readiness percentages, and medical contact holds synced directly from PostgreSQL.
          </Text>
        </GradientCard>

        {loading ? (
          <Text style={{ color: colors.textMuted }}>Loading club roster...</Text>
        ) : roster.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>
            No squad athletes linked to this club yet.
          </Text>
        ) : (
          roster.map((player) => (
            <View
              key={player.id}
              style={[
                styles.playerRow,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
              ]}
            >
              <View>
                <Text style={[styles.playerName, { color: colors.textPrimary }]}>
                  #{player.jerseyNumber || '—'} {player.fullName}
                </Text>
                <Text style={[styles.playerPos, { color: colors.textMuted }]}>
                  {player.unit} • {player.positionTitle}
                </Text>
              </View>
              <View style={styles.playerRight}>
                <Text style={[styles.playerScore, { color: colors.accentPrimary }]}>
                  {player.readinessScore !== null ? `${player.readinessScore}%` : '—'}
                </Text>
                <Text
                  style={[
                    styles.playerLoad,
                    {
                      color:
                        player.status === 'cleared'
                          ? colors.statusConnected
                          : player.status === 'modified'
                            ? colors.statusWarning
                            : colors.statusDanger,
                    },
                  ]}
                >
                  {player.contactCleared ? player.status : 'non-contact'}
                </Text>
              </View>
            </View>
          ))
        )}

        <AppButton label="Sign Out" onPress={onLogOut} variant="secondary" />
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
