'use client';

import React, { useEffect, useState } from 'react';
import '../../../../styles/coach-portal/analytics.css';
import { createClient } from '../../../../lib/supabase/client';
import { getSquadTelemetryOverview } from '@athletefit/database';

type OverviewData = Awaited<ReturnType<typeof getSquadTelemetryOverview>>;

interface AiAuditSummary {
  total_athletes: number;
  optimal_count: number;
  attention_count: number;
  critical_count: number;
  computed_latency_ms: number;
  results: Array<{
    athlete_id: string;
    full_name: string;
    readiness_score: number;
    readiness_state: string;
    volume_scaling_factor: number;
    recommendation_mode: string;
    medical_hold: boolean;
  }>;
}

function buildPolylinePath(values: number[], width = 800, height = 240): string {
  if (values.length === 0) return `M0,${height - 20} L${width},${height - 20}`;
  if (values.length === 1) {
    const y = Math.round(height - Math.min(height - 30, (values[0] / 1000) * (height - 40)) - 20);
    return `M0,${y} L${width},${y}`;
  }
  const maxVal = Math.max(...values, 800);
  const stepX = width / (values.length - 1);
  return values
    .map((val, idx) => {
      const x = Math.round(idx * stepX);
      const y = Math.round(height - 20 - (val / maxVal) * (height - 50));
      return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');
}

export default function SquadTelemetryAnalyticsPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiAudit, setAiAudit] = useState<AiAuditSummary | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const runAiSquadAudit = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const supabase = createClient();
      const { data: logs } = await supabase
        .from('daily_readiness_logs')
        .select('athlete_id, hrv_rmssd, sleep_minutes, resting_heart_rate, collision_soreness_score, log_date')
        .order('log_date', { ascending: false });

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, role')
        .eq('role', 'athlete');

      const { data: injuries } = await supabase
        .from('athlete_injuries')
        .select('athlete_id, contact_cleared, is_concussion, cleared_at')
        .is('cleared_at', null);

      const latestByAthlete = new Map<string, {
        hrv_rmssd: number | null;
        sleep_minutes: number | null;
        resting_heart_rate: number | null;
        collision_soreness_score: number | null;
      }>();
      for (const row of logs ?? []) {
        if (!latestByAthlete.has(row.athlete_id)) {
          latestByAthlete.set(row.athlete_id, row);
        }
      }

      const athletesPayload = (profiles ?? []).map((p) => {
        const latest = latestByAthlete.get(p.id);
        const activeInjuries = (injuries ?? []).filter((i) => i.athlete_id === p.id);
        const contactCleared = !activeInjuries.some((i) => i.contact_cleared === false);
        const isConcussion = activeInjuries.some((i) => i.is_concussion === true);
        return {
          athlete_id: p.id,
          full_name: p.full_name,
          microcycle_day: 'MD-3',
          hrv_rmssd: latest?.hrv_rmssd ? Number(latest.hrv_rmssd) : null,
          sleep_minutes: latest?.sleep_minutes ?? null,
          resting_heart_rate: latest?.resting_heart_rate ?? null,
          collision_soreness_score: latest?.collision_soreness_score ?? null,
          contact_cleared: contactCleared,
          is_concussion: isConcussion,
        };
      });

      const res = await fetch('/api/ai/readiness-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ athletes: athletesPayload }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAiError(json.error ?? 'AI Engine request failed.');
        return;
      }
      setAiAudit(json as AiAuditSummary);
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
        const overview = await getSquadTelemetryOverview(supabase, user.id);
        if (active) setData(overview);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const wearablesByProvider = (provider: string) => {
    const rows = (data?.wearables ?? []).filter((w) => w.provider === provider);
    const activeCount = rows.filter((w) => w.is_active && (w.consecutive_sync_failures ?? 0) === 0).length;
    const staleCount = rows.filter((w) => (w.consecutive_sync_failures ?? 0) > 0).length;
    const latestSync = rows
      .map((w) => w.last_synced_at)
      .filter(Boolean)
      .sort()
      .reverse()[0];
    return { total: rows.length, activeCount, staleCount, latestSync };
  };

  const miHealth = wearablesByProvider('mi_health');
  const apple = wearablesByProvider('apple_health');
  const garmin = wearablesByProvider('garmin');
  const fitbit = wearablesByProvider('fitbit');

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div>
          <h1 className="analytics-title">Squad Biometric Analytics</h1>
        </div>
      </div>

      <section className="analytics-card">
        <div className="analytics-card-header">
          <div>
            <h2 className="analytics-card-title">
              High-Speed Running (HSR &gt; 5.5 m/s) Unit Comparison
            </h2>
            <p className="analytics-card-subtitle">
              Computed from live Supabase workout_execution_logs
            </p>
          </div>
          <div className="analytics-legend">
            <span className="analytics-legend--backline">
              ● Backline Avg ({data?.backsAvgHsr ?? 0}m)
            </span>
            <span className="analytics-legend--forwards">
              ● Forwards Pack Avg ({data?.forwardsAvgHsr ?? 0}m)
            </span>
          </div>
        </div>

        <div className="analytics-waveform-box">
          {loading ? (
            <p style={{ padding: '1rem', color: 'var(--text-muted)' }}>
              Loading telemetry overlay from database...
            </p>
          ) : (
            <svg className="analytics-waveform-svg" viewBox="0 0 800 240" preserveAspectRatio="none">
              <path
                d={buildPolylinePath(data?.backsSeries ?? [])}
                fill="none"
                stroke="var(--color-volt-lime)"
                strokeWidth="3"
              />
              <path
                d={buildPolylinePath(data?.forwardsSeries ?? [])}
                fill="none"
                stroke="var(--color-electric-orchid)"
                strokeWidth="2.5"
                strokeDasharray="4,4"
              />
            </svg>
          )}
        </div>
      </section>

      <section className="analytics-card">
        <h2 className="analytics-card-title">IoT Wearable Fleet Health</h2>
        <div className="analytics-fleet-grid">
          <div className="analytics-fleet-card">
            <div className="analytics-fleet-name">Mi Health API Fleet</div>
            <div className="analytics-fleet-count analytics-fleet-count--cleared">
              {miHealth.activeCount} / {miHealth.total} Active
            </div>
            <div className="analytics-fleet-meta">
              {miHealth.latestSync ? `Last sync: ${new Date(miHealth.latestSync).toLocaleString()}` : 'No syncs recorded'}
            </div>
          </div>
          <div className="analytics-fleet-card">
            <div className="analytics-fleet-name">Fitbit Web API</div>
            <div className="analytics-fleet-count analytics-fleet-count--cleared">
              {fitbit.activeCount} / {fitbit.total} Active
            </div>
            <div className="analytics-fleet-meta">
              {fitbit.latestSync ? `Last sync: ${new Date(fitbit.latestSync).toLocaleString()}` : 'No syncs recorded'}
            </div>
          </div>
          <div className="analytics-fleet-card">
            <div className="analytics-fleet-name">Apple HealthKit Pods</div>
            <div className="analytics-fleet-count analytics-fleet-count--cleared">
              {apple.activeCount} / {apple.total} Active
            </div>
            <div className="analytics-fleet-meta">
              {apple.latestSync ? `Last sync: ${new Date(apple.latestSync).toLocaleString()}` : 'No syncs recorded'}
            </div>
          </div>
          <div className="analytics-fleet-card">
            <div className="analytics-fleet-name">Garmin Connect IQ</div>
            <div className="analytics-fleet-count analytics-fleet-count--modified">
              {garmin.activeCount} Active / {garmin.staleCount} Stale
            </div>
            <div className="analytics-fleet-meta">
              {garmin.latestSync ? `Last sync: ${new Date(garmin.latestSync).toLocaleString()}` : 'No syncs recorded'}
            </div>
          </div>
        </div>
      </section>
      <section className="analytics-card">
        <div className="analytics-card-header">
          <div>
            <h2 className="analytics-card-title">AI Squad Readiness Audit</h2>
            <p className="analytics-card-subtitle">
              Powered by FastAPI Periodization &amp; Safety Engine (/api/ai/readiness-audit)
            </p>
          </div>
          <button
            type="button"
            onClick={runAiSquadAudit}
            disabled={aiLoading}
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
            {aiLoading ? 'Running AI Audit...' : 'Run AI Readiness Audit'}
          </button>
        </div>

        {aiError ? (
          <p style={{ color: 'var(--status-critical)', fontSize: '0.8125rem', marginTop: '0.75rem' }}>
            {aiError}
          </p>
        ) : null}

        {aiAudit ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Total: <strong>{aiAudit.total_athletes}</strong> · Optimal:{' '}
              <strong style={{ color: 'var(--status-cleared)' }}>{aiAudit.optimal_count}</strong> · Attention:{' '}
              <strong style={{ color: 'var(--status-modified)' }}>{aiAudit.attention_count}</strong> · Critical Hold:{' '}
              <strong style={{ color: 'var(--status-critical)' }}>{aiAudit.critical_count}</strong> · Latency:{' '}
              <strong>{aiAudit.computed_latency_ms}ms</strong>
            </div>
            <div className="analytics-fleet-grid">
              {aiAudit.results.map((r) => (
                <div key={r.athlete_id} className="analytics-fleet-card">
                  <div className="analytics-fleet-name">{r.full_name}</div>
                  <div
                    className={`analytics-fleet-count ${
                      r.readiness_state === 'optimal'
                        ? 'analytics-fleet-count--cleared'
                        : 'analytics-fleet-count--modified'
                    }`}
                  >
                    {r.readiness_score}% ({r.readiness_state.replace('_', ' ')})
                  </div>
                  <div className="analytics-fleet-meta">
                    Volume ×{r.volume_scaling_factor} · Mode: {r.recommendation_mode.replace('_', ' ')}
                    {r.medical_hold ? ' · MEDICAL HOLD' : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
