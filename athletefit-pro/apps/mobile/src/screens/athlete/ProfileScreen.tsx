import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import {
  getAthleteDashboardData,
  updatePreferredTheme,
} from '@athletefit/database';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  PillChip,
} from '../../components/AppPrimitives';

interface ProfileScreenProps {
  userId: string;
  onLogOut: () => void;
  onReplayOnboarding: () => void;
}

type DashboardData = Awaited<ReturnType<typeof getAthleteDashboardData>>;

function getInitials(name: string | null | undefined): string {
  if (!name) return 'AF';
  const parts = name.trim().split(/\s+/);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'AF'
  );
}

function calcAge(birthDate: string | null | undefined): string {
  if (!birthDate) return '--';
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return '--';
  const diff = Date.now() - b.getTime();
  return `${Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))}`;
}

export function ProfileScreen({
  userId,
  onLogOut,
  onReplayOnboarding,
}: ProfileScreenProps) {
  const { colors, mode, setMode } = useTheme();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingTheme, setSavingTheme] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await getAthleteDashboardData(supabase, userId);
        if (!active) return;
        setData(res);
        if (res.profile?.preferred_theme === 'light' || res.profile?.preferred_theme === 'dark') {
          setMode(res.profile.preferred_theme);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [userId, setMode]);

  const handleThemeSelect = async (next: 'dark' | 'light') => {
    setMode(next);
    setSavingTheme(true);
    try {
      await updatePreferredTheme(supabase, userId, next);
    } finally {
      setSavingTheme(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.accentPrimary} />
        <Text style={[styles.mutedText, { color: colors.textMuted }]}>
          Loading athlete profile...
        </Text>
      </View>
    );
  }

  const fullName = data?.profile?.full_name ?? 'Athlete';
  const ap = data?.athleteProfile ?? null;
  const org = data?.organization ?? null;
  const wearables = data?.wearableConnections ?? [];
  const bmi =
    ap?.bmi ??
    (ap?.weight_kg && ap?.height_cm
      ? Number((ap.weight_kg / Math.pow(ap.height_cm / 100, 2)).toFixed(1))
      : null);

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
              {getInitials(fullName)}
            </Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={[styles.nameTitle, { color: colors.textPrimary }]}>
              {fullName}
            </Text>
            <Text style={[styles.roleText, { color: colors.textMuted }]}>
              {ap?.primary_position ?? 'Position Unset'} •{' '}
              {ap?.position_group?.toUpperCase() ?? 'SQUAD'}
            </Text>
            <BadgePill
              label={org?.name ?? 'Independent Profile'}
              tone="lime"
            />
          </View>
        </View>

        <View
          style={[
            styles.statSummaryBar,
            { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
          ]}
        >
          <Text style={[styles.statSummaryText, { color: colors.textPrimary }]}>
            {data?.completedWorkoutCount ?? 0} Workouts Logged •{' '}
            {ap?.weekly_frequency ?? 0} Days/Wk Target
          </Text>
        </View>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Biometric Baseline
          </Text>
          <TouchableOpacity onPress={onReplayOnboarding}>
            <Text style={[styles.actionLink, { color: colors.accentPrimary }]}>
              Update Baseline
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bioGrid}>
          {[
            { label: 'Age', value: calcAge(ap?.birth_date) },
            {
              label: 'Height',
              value: ap?.height_cm != null ? `${ap.height_cm} cm` : '--',
            },
            {
              label: 'Weight',
              value: ap?.weight_kg != null ? `${ap.weight_kg} kg` : '--',
            },
            {
              label: 'BMI Profile',
              value: bmi != null ? `${bmi}` : '--',
            },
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
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Training Environment
            </Text>
            <Text style={[styles.sectionSub, { color: colors.textMuted }]}>
              {ap?.equipment_access?.length ?? 0} Equipment Items • Match Day:{' '}
              {ap?.match_day_default ?? 'Unset'}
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
        {wearables.length === 0 ? (
          <Text style={[styles.mutedText, { color: colors.textMuted }]}>
            No wearables paired. Run setup to connect HealthKit, Mi Health, Garmin, or Fitbit.
          </Text>
        ) : (
          wearables.map((device) => (
            <View
              key={device.id}
              style={[
                styles.deviceRow,
                { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.deviceName, { color: colors.textPrimary }]}>
                {device.provider.replace('_', ' ').toUpperCase()}
              </Text>
              <BadgePill
                label={device.is_active ? 'Connected' : 'Paused'}
                tone={device.is_active ? 'connected' : 'neutral'}
                dot={Boolean(device.is_active)}
              />
            </View>
          ))
        )}
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Club &amp; Organization
        </Text>
        <Text style={[styles.clubLine, { color: colors.textMuted }]}>
          {org
            ? `${org.name} • Invite Code: ${org.invite_code}`
            : 'No organization linked — enter a club invite code during onboarding.'}
        </Text>
      </GradientCard>

      <GradientCard style={styles.sectionCard}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            System Preferences
          </Text>
          {savingTheme ? (
            <Text style={[styles.mutedText, { color: colors.accentPrimary }]}>
              Saving...
            </Text>
          ) : null}
        </View>

        <View style={styles.themeRow}>
          <Text style={[styles.prefLabel, { color: colors.textMuted }]}>
            Color Theme Mode
          </Text>
          <View style={styles.pillRow}>
            <PillChip
              label="Dark Night Indigo"
              selected={mode === 'dark'}
              onPress={() => handleThemeSelect('dark')}
            />
            <PillChip
              label="Light Orchid"
              selected={mode === 'light'}
              onPress={() => handleThemeSelect('light')}
            />
          </View>
        </View>
      </GradientCard>

      <AppButton
        label="Log Out of AthleteFit"
        onPress={onLogOut}
        variant="danger"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  mutedText: {
    ...typography.captionLabel,
  },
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
    gap: 4,
    alignItems: 'flex-start',
  },
  nameTitle: {
    ...typography.heading1,
  },
  roleText: {
    ...typography.captionLabel,
    marginBottom: 4,
  },
  statSummaryBar: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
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
    gap: 3,
  },
  bioLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  bioVal: {
    ...typography.heading2,
  },
  deviceRow: {
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceName: {
    ...typography.captionBold,
  },
  clubLine: {
    ...typography.bodyMedium,
  },
  themeRow: {
    gap: 8,
  },
  prefLabel: {
    ...typography.captionBold,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
