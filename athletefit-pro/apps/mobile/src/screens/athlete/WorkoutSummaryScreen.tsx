import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { updateExecutionFeedback } from '@athletefit/database';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../../components/AppPrimitives';
import { CompletedSessionMetrics } from '../../types/navigation';

interface WorkoutSummaryScreenProps {
  metrics: CompletedSessionMetrics;
  onSaveAndReturn: (updatedRpe: number, notes: string) => void;
}

const RPE_OPTIONS = [
  { value: 6, label: '6 • Moderate' },
  { value: 7, label: '7 • Hard' },
  { value: 8, label: '8 • Tough' },
  { value: 9, label: '9 • Max' },
  { value: 10, label: '10 • Peak' },
];

export function WorkoutSummaryScreen({
  metrics,
  onSaveAndReturn,
}: WorkoutSummaryScreenProps) {
  const { colors } = useTheme();
  const [selectedRpe, setSelectedRpe] = useState(metrics.rpe || 7);
  const [notes, setNotes] = useState(metrics.coachNotes);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const summaryGrid = [
    {
      label: 'Total Tonnage',
      value: `${metrics.tonnageKg.toLocaleString()} kg`,
      delta: 'Logged sets volume',
      accent: colors.accentPrimary,
    },
    {
      label: 'Sprint Avg',
      value: metrics.sprintAvgSec !== null ? `${metrics.sprintAvgSec} s` : '--',
      delta: metrics.sprintAvgSec !== null ? 'Benchmark captured' : 'No sprint split',
      accent: colors.statusConnected,
    },
    {
      label: 'High-Speed Dist',
      value: `${metrics.highSpeedMeters} m`,
      delta: '> 5.5 m/s effort',
      accent: colors.accentSecondary,
    },
    {
      label: 'Peak Heart Rate',
      value: metrics.peakHr > 0 ? `${metrics.peakHr} bpm` : '--',
      delta: 'Session peak',
      accent: colors.zone5,
    },
    {
      label: 'Zone 5 Effort',
      value: metrics.zone5Label,
      delta: 'Max intensity window',
      accent: colors.zone4,
    },
    {
      label: 'Database Status',
      value: metrics.executionLogId ? 'Saved' : 'Draft',
      delta: metrics.collisionReadinessDelta,
      accent: colors.statusConnected,
    },
  ];

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      if (metrics.executionLogId) {
        const composed = `RPE ${selectedRpe}/10${notes.trim() ? ` — ${notes.trim()}` : ''}`;
        await updateExecutionFeedback(supabase, metrics.executionLogId, composed);
      }
      onSaveAndReturn(selectedRpe, notes);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save session notes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Post-Workout Summary"
        subtitle={metrics.durationLabel}
        rightSlot={
          <BadgePill
            label={metrics.executionLogId ? 'Synced to DB' : 'Local Draft'}
            tone={metrics.executionLogId ? 'connected' : 'neutral'}
            dot
          />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBlock}>
          <BadgePill label="SESSION COMPLETED" tone="lime" dot />
          <Text style={[styles.heroTitle, { color: colors.textPrimary }]}>
            Workout Recorded
          </Text>
          <Text style={[styles.heroSub, { color: colors.textMuted }]}>
            Review your recorded load metrics and add RPE feedback for your coaching staff.
          </Text>
        </View>

        {errorMsg ? (
          <View
            style={[
              styles.errorBox,
              { backgroundColor: colors.dangerBg, borderColor: colors.statusDanger },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>
              {errorMsg}
            </Text>
          </View>
        ) : null}

        <View style={styles.metricGrid}>
          {summaryGrid.map((tile) => (
            <View
              key={tile.label}
              style={[
                styles.gridCard,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.gridLabel, { color: colors.textMuted }]}>
                {tile.label}
              </Text>
              <Text style={[styles.gridValue, { color: colors.textPrimary }]}>
                {tile.value}
              </Text>
              <Text style={[styles.gridDelta, { color: tile.accent }]}>
                {tile.delta}
              </Text>
            </View>
          ))}
        </View>

        <GradientCard style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Rate Perceived Exertion (RPE)
          </Text>
          <View style={styles.rpeRow}>
            {RPE_OPTIONS.map((opt) => {
              const active = selectedRpe === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setSelectedRpe(opt.value)}
                  style={[
                    styles.rpeChip,
                    {
                      backgroundColor: active ? colors.accentPrimary : colors.bgInner,
                      borderColor: active ? colors.accentPrimary : colors.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rpeChipText,
                      { color: active ? colors.textOnAccent : colors.textPrimary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.notesLabel, { color: colors.textMuted }]}>
            Coach Notes &amp; Knock Feedback
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Record how you felt during lifts or sprints..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.notesInput,
              {
                backgroundColor: colors.bgInner,
                borderColor: colors.borderSubtle,
                color: colors.textPrimary,
              },
            ]}
          />
        </GradientCard>

        <View style={styles.actions}>
          <AppButton
            label={saving ? 'Saving Feedback...' : 'Save & Return to Dashboard  →'}
            onPress={handleSave}
            disabled={saving}
            variant="primary"
          />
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
  heroBlock: {
    gap: 6,
  },
  heroTitle: {
    ...typography.displayBoldMobile,
  },
  heroSub: {
    ...typography.bodyMedium,
  },
  errorBox: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  errorText: {
    ...typography.captionBold,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gridCard: {
    width: '48.5%',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  gridLabel: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  gridValue: {
    ...typography.metricBold,
    fontSize: 20,
  },
  gridDelta: {
    ...typography.micro,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heading2,
  },
  rpeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rpeChip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  rpeChipText: {
    ...typography.captionBold,
  },
  notesLabel: {
    ...typography.captionBold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  notesInput: {
    minHeight: 78,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  actions: {
    gap: spacing.sm,
  },
});
