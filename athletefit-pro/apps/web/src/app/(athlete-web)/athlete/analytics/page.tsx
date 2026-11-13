'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../../lib/supabase/client';
import { getAthleteAnalyticsData } from '@athletefit/database';

type AnalyticsPayload = Awaited<ReturnType<typeof getAthleteAnalyticsData>>;

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, '0')} min`;
}

export default function AthleteAnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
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
        const payload = await getAthleteAnalyticsData(supabase, user.id);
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

  const latestBenchmark = data?.benchmarks[0] ?? null;
  const totalTonnage = (data?.executions ?? []).reduce(
    (sum, ex) => sum + Number(ex.total_tonnage_kg ?? 0),
    0
  );

  const hsrValues = [...(data?.executions ?? [])]
    .reverse()
    .map((ex) => Number(ex.high_speed_running_meters ?? 0));

  const maxHsr = Math.max(...hsrValues, 800);
  const points =
    hsrValues.length > 0
      ? hsrValues
          .map((val, idx) => {
            const x =
              hsrValues.length === 1
                ? 300
                : Math.round(20 + (idx / (hsrValues.length - 1)) * 560);
            const y = Math.round(170 - (val / maxHsr) * 120);
            return `${x},${y}`;
          })
          .join(' ')
      : '20,170 580,170';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      <div>
        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', fontWeight: 600 }}>
          [SCREEN AW-04] PERFORMANCE ANALYTICS &amp; RUGBY METRICS
        </span>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Athletic Progress &amp; Bronco Trends</h1>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading athletic analytics from Supabase...</p>
      ) : (
        <>
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-md)' }}>
            <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {(latestBenchmark?.test_type ?? 'BRONCO 1.2KM TEST').toUpperCase()}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', marginBlock: '0.25rem' }}>
                {latestBenchmark?.result_seconds
                  ? formatSeconds(Number(latestBenchmark.result_seconds))
                  : 'No benchmark'}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--status-cleared)' }}>
                {latestBenchmark?.recorded_date
                  ? `Recorded ${latestBenchmark.recorded_date}`
                  : 'Complete a test benchmark to display progress'}
              </div>
            </div>

            <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                CUMULATIVE LOGGED TONNAGE
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-secondary)', marginBlock: '0.25rem' }}>
                {Math.round(totalTonnage).toLocaleString()} kg
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Across {(data?.executions ?? []).length} executed workout sessions
              </div>
            </div>
          </section>

          <section style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-divider)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 'var(--space-sm)' }}>
              High-Speed Running (HSR &gt; 5.5 m/s) Volume
            </h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
              Session meters logged from workout_execution_logs
            </p>

            <div
              style={{
                height: '200px',
                backgroundColor: 'var(--bg-app)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-divider)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="100%" height="100%" viewBox="0 0 600 200" preserveAspectRatio="none">
                <polyline
                  fill="none"
                  stroke="var(--color-volt-lime)"
                  strokeWidth="3"
                  points={points}
                />
              </svg>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
