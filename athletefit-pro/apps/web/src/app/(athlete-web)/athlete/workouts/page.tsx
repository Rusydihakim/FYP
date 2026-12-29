'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../../lib/supabase/client';
import {
  getAthleteWorkoutSessionData,
  saveCompletedWorkoutExecution,
} from '@athletefit/database';

interface PrescribedExerciseRow {
  exerciseId: string;
  name: string;
  sets: number;
  reps: string;
  rpe: number;
  completed: boolean;
}

interface AiRecommendationResult {
  readiness_score: number;
  readiness_state: string;
  volume_scaling_factor: number;
  rpe_cap: number;
  recommendation_mode: string;
  computed_latency_ms: number;
  warnings: string[];
  rationale: string[];
}

export default function AthleteWorkoutsPage() {
  const [sessionTitle, setSessionTitle] = useState('Scheduled Rugby Session');
  const [microDay, setMicroDay] = useState('—');
  const [scheduledWorkoutId, setScheduledWorkoutId] = useState<string | null>(null);
  const [exercises, setExercises] = useState<PrescribedExerciseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiRecommendationResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleRunAiCheck = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: logs }, { data: injuries }] = await Promise.all([
        supabase
          .from('daily_readiness_logs')
          .select('hrv_rmssd, sleep_minutes, resting_heart_rate, collision_soreness_score')
          .eq('athlete_id', user.id)
          .order('log_date', { ascending: false })
          .limit(1),
        supabase
          .from('athlete_injuries')
          .select('contact_cleared, is_concussion')
          .eq('athlete_id', user.id)
          .is('cleared_at', null),
      ]);

      const latest = logs?.[0];
      const contactCleared = !(injuries ?? []).some((i) => i.contact_cleared === false);
      const isConcussion = (injuries ?? []).some((i) => i.is_concussion === true);

      const res = await fetch('/api/ai/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          athlete_id: user.id,
          sport: 'rugby_union',
          microcycle_day: microDay !== '—' ? microDay : 'MD-3',
          hrv_rmssd: latest?.hrv_rmssd ? Number(latest.hrv_rmssd) : null,
          sleep_minutes: latest?.sleep_minutes ?? null,
          resting_heart_rate: latest?.resting_heart_rate ?? null,
          collision_soreness_score: latest?.collision_soreness_score ?? null,
          contact_cleared: contactCleared,
          is_concussion: isConcussion,
          exercises: exercises.map((ex) => ({
            exercise_id: ex.exerciseId,
            name: ex.name,
            target_sets: Math.max(1, Math.min(12, ex.sets)),
            target_reps: ex.reps,
            target_rpe: Math.max(1, Math.min(10, ex.rpe)),
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error ?? 'AI Engine request failed.');
        return;
      }
      setAiResult(json as AiRecommendationResult);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Engine.');
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const data = await getAthleteWorkoutSessionData(supabase, user.id);
        if (!active) return;
        setScheduledWorkoutId(data.scheduledWorkoutId);
        if (data.title) setSessionTitle(data.title);
        if (data.microcycleDay) setMicroDay(data.microcycleDay);
        setExercises(
          data.exercises.map((item) => ({
            exerciseId: item.exercise_id,
            name: item.exercise_catalog?.name ?? 'Prescribed Exercise',
            sets: item.target_sets,
            reps: item.target_reps,
            rpe: Number(item.target_rpe ?? 8.0),
            completed: false,
          }))
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const toggleSet = (idx: number) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === idx ? { ...ex, completed: !ex.completed } : ex))
    );
  };

  const handleSaveSession = async () => {
    if (saving || exercises.length === 0) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const completed = exercises.filter((e) => e.completed);
      await saveCompletedWorkoutExecution(supabase, {
        athleteId: user.id,
        scheduledWorkoutId,
        durationSeconds: 2700,
        totalTonnageKg: completed.length * 1200,
        avgHeartRate: 150,
        peakHeartRate: 178,
        zone5DurationSeconds: 320,
        highSpeedRunningMeters: 520,
        athleteFeedback: 'Logged via AthleteFit Pro Web Workout Logger.',
        sets: completed.map((ex, index) => ({
          exerciseId: ex.exerciseId,
          setNumber: index + 1,
          weightKg: 100,
          repsCompleted: 4,
          rpeRating: ex.rpe,
        })),
      });
      setSavedMsg('✓ Session logged to workout_execution_logs & workout_set_logs.');
    } catch (err: unknown) {
      setSavedMsg(err instanceof Error ? err.message : 'Unable to save session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {microDay} • {sessionTitle}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={aiLoading || exercises.length === 0}
            onClick={handleRunAiCheck}
            style={{
              paddingBlock: '0.5rem',
              paddingInline: '1rem',
              backgroundColor: 'var(--bg-surface-elevated)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-divider)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
            }}
          >
            {aiLoading ? 'Checking AI...' : 'AI Safety & Load Check'}
          </button>
          <button
            type="button"
            disabled={saving || exercises.length === 0}
            onClick={handleSaveSession}
            style={{
              paddingBlock: '0.5rem',
              paddingInline: '1rem',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--color-midnight-indigo)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
            }}
          >
            {saving ? 'Saving...' : 'Complete & Log Session'}
          </button>
        </div>
      </div>

      {aiError ? (
        <p style={{ color: 'var(--status-critical)', fontSize: '0.875rem', fontWeight: 600 }}>
          {aiError}
        </p>
      ) : null}

      {aiResult ? (
        <section
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-divider)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>
            AI Readiness: {aiResult.readiness_score}% ({aiResult.readiness_state.replace('_', ' ')}) · Volume ×{aiResult.volume_scaling_factor} · RPE Cap {aiResult.rpe_cap}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Mode: {aiResult.recommendation_mode.replace('_', ' ')} · Computed in {aiResult.computed_latency_ms}ms
          </div>
          {aiResult.warnings.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8125rem', color: 'var(--status-modified)' }}>
              {aiResult.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {savedMsg ? (
        <p style={{ color: 'var(--status-cleared)', fontSize: '0.875rem', fontWeight: 600 }}>
          {savedMsg}
        </p>
      ) : null}

      <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>
          Prescribed Exercise Sets ({exercises.length})
        </h2>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading prescribed sets...</p>
        ) : exercises.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No workout exercises assigned in database.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {exercises.map((ex, idx) => (
              <div
                key={`${ex.exerciseId}-${idx}`}
                style={{
                  padding: '1rem',
                  backgroundColor: ex.completed ? 'color-mix(in oklab, var(--status-cleared), transparent 92%)' : 'var(--bg-app)',
                  border: ex.completed ? '1px solid var(--status-cleared)' : '1px solid var(--border-divider)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 'var(--space-sm)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{ex.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Target: {ex.sets} Sets × {ex.reps} (RPE {ex.rpe})
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSet(idx)}
                  style={{
                    paddingBlock: '0.375rem',
                    paddingInline: '0.875rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: ex.completed ? 'var(--status-cleared)' : 'var(--bg-surface-elevated)',
                    color: ex.completed ? 'var(--color-midnight-indigo)' : 'var(--text-primary)',
                    border: '1px solid var(--border-divider)',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  {ex.completed ? '✓ Completed' : 'Mark Done'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
