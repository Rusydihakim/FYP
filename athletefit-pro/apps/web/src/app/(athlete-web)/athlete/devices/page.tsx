'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../../lib/supabase/client';
import { getAthleteAnalyticsData } from '@athletefit/database';

type WearableRow = Awaited<ReturnType<typeof getAthleteAnalyticsData>>['wearables'][number];

const PROVIDER_LABELS: Record<string, string> = {
  apple_health: 'Apple HealthKit',
  whoop: 'WHOOP Cloud API',
  garmin: 'Garmin Connect IQ',
  fitbit: 'Fitbit Web API',
  health_connect: 'Android Health Connect',
};

export default function AthleteDevicesPage() {
  const [devices, setDevices] = useState<WearableRow[]>([]);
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
        const analytics = await getAthleteAnalyticsData(supabase, user.id);
        if (active) setDevices(analytics.wearables);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      <div>
        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', fontWeight: 600 }}>
          [SCREEN AW-05] CONNECTED DEVICES STATUS (VIEW ONLY)
        </span>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Connected Wearables</h1>
      </div>

      <div
        style={{
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'color-mix(in oklab, var(--accent-secondary), transparent 88%)',
          border: '1px solid var(--accent-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
        }}
      >
        <span style={{ fontSize: '1.25rem' }}>📱</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Device Pairing via Mobile Only</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            To pair, calibrate, or configure a new sensor pod, please open the <strong>AthleteFit Pro Mobile App</strong> on your smartphone.
          </div>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading wearable connections from Supabase...</p>
      ) : devices.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>No wearable devices connected yet.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-md)' }}>
          {devices.map((d) => (
            <div
              key={d.id}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-divider)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {PROVIDER_LABELS[d.provider] ?? d.provider}
                </span>
                <span
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    color: d.is_active ? 'var(--status-cleared)' : 'var(--text-muted)',
                  }}
                >
                  ● {d.is_active ? 'Active' : 'Standby'}
                </span>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Failures: {d.consecutive_sync_failures ?? 0}
              </div>

              <div style={{ borderTop: '1px solid var(--border-divider)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                <span>Provider Key: <strong>{d.provider}</strong></span>
                <span>
                  Sync:{' '}
                  <strong>
                    {d.last_synced_at ? new Date(d.last_synced_at).toLocaleString() : 'Pending'}
                  </strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
