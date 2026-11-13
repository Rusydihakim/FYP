'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '../../../../lib/supabase/client';
import { getAthleteDashboardData } from '@athletefit/database';

type DashboardPayload = Awaited<ReturnType<typeof getAthleteDashboardData>>;

export default function AthleteTrainingHub() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const payload = await getAthleteDashboardData(supabase, user.id);
        if (active) setData(payload);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p style={{ color: 'var(--text-muted)' }}>Loading athlete telemetry...</p>;
  }

  const latestReadiness = data?.readinessLogs[0] ?? null;
  const openHold = (data?.openInjuries ?? []).find((i) => i.contact_cleared === false);
  const nextScheduled = data?.scheduledWorkouts[0] ?? null;
  const fallbackTemplate = data?.programTemplates[0] ?? null;
  const workoutTitle =
    nextScheduled?.workout_templates?.title ?? fallbackTemplate?.title ?? 'No session assigned';
  const microDay =
    nextScheduled?.microcycle_day ?? fallbackTemplate?.microcycle_day ?? '—';
  const focusPillar =
    nextScheduled?.workout_templates?.focus_pillar ?? fallbackTemplate?.focus_pillar ?? 'Ready';

  const firstName = data?.profile?.full_name?.split(' ')[0] ?? 'Athlete';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      <div>
        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', fontWeight: 600 }}>
          [SCREEN AW-02] ATHLETE WEB TRAINING HUB
        </span>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Welcome Back, {firstName}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          {data?.organization?.name ?? 'Club Unassigned'} •{' '}
          {data?.athleteProfile?.primary_position ?? 'Squad Athlete'} • Microcycle: {microDay}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-md)' }}>
        <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
          <div
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '9999px',
              border: `8px solid ${openHold ? 'var(--status-critical)' : 'var(--status-cleared)'}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: openHold ? 'var(--status-critical)' : 'var(--status-cleared)' }}>
              {latestReadiness?.recovery_score !== null && latestReadiness?.recovery_score !== undefined
                ? `${latestReadiness.recovery_score}%`
                : '—'}
            </span>
            <span style={{ fontSize: '0.625rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              {latestReadiness?.readiness_status ?? 'No log'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
              {openHold ? `Medical Hold (${openHold.rtp_stage})` : 'Full Contact Cleared'}
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              {latestReadiness
                ? `HRV rMSSD ${latestReadiness.hrv_rmssd ?? '—'} ms, resting heart rate ${latestReadiness.resting_heart_rate ?? '—'} bpm, sleep ${latestReadiness.sleep_minutes ?? '—'} mins.`
                : 'No daily readiness entry recorded yet.'}
            </p>
          </div>
        </section>

        <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-secondary)', fontWeight: 700 }}>
                TODAY’S SCHEDULED WORKOUT
              </span>
              <span style={{ fontSize: '0.6875rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                {microDay} • {focusPillar}
              </span>
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{workoutTitle}</h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {nextScheduled
                ? `Scheduled ${nextScheduled.scheduled_date} • Status: ${nextScheduled.status}`
                : 'Open the logger to view your assigned exercises.'}
            </p>
          </div>

          <Link
            href="/athlete/workouts"
            style={{
              alignSelf: 'flex-start',
              marginTop: 'var(--space-md)',
              paddingBlock: '0.5rem',
              paddingInline: '1rem',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--color-midnight-indigo)',
              borderRadius: 'var(--radius-md)',
              fontWeight: 700,
              fontSize: '0.8125rem',
            }}
          >
            Open Workout Logger ➔
          </Link>
        </section>
      </div>

      <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 'var(--space-xs)' }}>
          <span>📋</span>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>
            Coach Tactical Note ({data?.latestCoachNote?.coachName ?? 'Coaching Staff'})
          </h2>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          {data?.latestCoachNote?.text ?? 'No coach notes logged yet.'}
        </p>
      </section>
    </div>
  );
}
