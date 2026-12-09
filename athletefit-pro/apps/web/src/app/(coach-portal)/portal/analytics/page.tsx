'use client';

import React, { useEffect, useState } from 'react';
import '../../../../styles/coach-portal/analytics.css';
import { createClient } from '../../../../lib/supabase/client';
import { getSquadTelemetryOverview } from '@athletefit/database';

type OverviewData = Awaited<ReturnType<typeof getSquadTelemetryOverview>>;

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
    </div>
  );
}
