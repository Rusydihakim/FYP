'use client';

/**
 * ==============================================================================
 * AthleteFit Pro — Screen W-04: Positional Profile & Biometric Inspection
 * ==============================================================================
 * Function & Purpose of this Page:
 * 1. Deep-Dive Athlete Telemetry: Displays granular individual biometrics, heart rate
 *    zones (Z1 to Z5), HRV recovery logs, and physical test benchmarks (e.g. Bronco test).
 * 2. Positional Unit Categorization: Identifies whether the athlete is in the Forwards
 *    or Backs unit with specific rugby positional roles and anthropometrics (BMI, height, weight).
 * 3. Return-To-Play & Medical Clearance: Real-time tracking of athlete collision status.
 *    Allows coaches to toggle an athlete between "Full Contact Cleared" and "Medical Non-Contact Hold"
 *    persisting changes atomically to Supabase with coach user audit tracking.
 * 4. Microcycle Workout Schedule: Lists assigned, scheduled, and completed rugby training
 *    sessions tailored to the athlete's position.
 * ==============================================================================
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import '../../../../../styles/coach-portal/athlete-profile.css';
import { createClient } from '../../../../../lib/supabase/client';
import {
  getAthleteFullDetail,
  toggleAthleteContactClearance,
} from '@athletefit/database';

/**
 * Type representing the comprehensive athlete payload returned from the database,
 * containing profile, biometric samples, readiness logs, benchmarks, and injuries.
 */
type DetailPayload = Awaited<ReturnType<typeof getAthleteFullDetail>>;

/**
 * Helper function: Formats raw seconds into human-readable minutes and seconds string.
 * Example: 150 seconds -> "2:30 min"
 * @param sec - Duration in seconds
 * @returns Formatted string (e.g., "M:SS min")
 */
function formatDurationSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, '0')} min`;
}

export default function AthleteInspectionPage() {
  // Extract dynamic URL route parameter `/portal/athletes/[id]`
  const params = useParams<{ id: string }>();
  const athleteId = params?.id ?? '';

  // ---------------------------------------------------------------------------
  // Component State Variables
  // ---------------------------------------------------------------------------
  // Active inspection tab ('biometrics' | 'injuries' | 'workouts')
  const [activeTab, setActiveTab] = useState<'biometrics' | 'injuries' | 'workouts'>('biometrics');

  // Complete athlete data fetched from Supabase
  const [detail, setDetail] = useState<DetailPayload | null>(null);

  // Loading state while querying Supabase
  const [loading, setLoading] = useState(true);

  // Mutation lock to prevent double clicks during contact clearance toggle
  const [toggling, setToggling] = useState(false);

  /**
   * Function: loadDetail
   * Asynchronously queries Supabase via the shared database package to fetch:
   * - Athlete core profile and anthropometrics (weight, height, BMI)
   * - Squad membership and position
   * - Historical and recent readiness logs (HRV rMSSD, recovery scores)
   * - Physical performance benchmarks (Bronco, max sprint, strength)
   * - Telemetry samples (heart rate zone points)
   * - Active injury tracking and return-to-play records
   */
  const loadDetail = async () => {
    if (!athleteId) return;
    setLoading(true);
    try {
      const supabase = createClient();
      const res = await getAthleteFullDetail(supabase, athleteId);
      setDetail(res);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Effect Hook: Triggers athlete data fetching whenever the `athleteId` route parameter changes
   */
  useEffect(() => {
    loadDetail();
  }, [athleteId]);

  // ---------------------------------------------------------------------------
  // Business Logic: Return-to-Play & Contact Clearance Evaluation
  // ---------------------------------------------------------------------------
  // Check if there is an active injury record that has not yet been cleared
  const openHold = (detail?.injuries ?? []).find(
    (inj) => inj.cleared_at === null && inj.contact_cleared === false
  );
  // Player is cleared for full contact only if there are no open injury holds
  const contactCleared = !openHold;

  /**
   * Handler: handleToggleContact
   * Coaches can toggle the athlete's contact clearance status.
   * - Identifies the current authenticated coach user ID for audit logging
   * - Invokes `toggleAthleteContactClearance` in Supabase
   * - Re-fetches updated telemetry and injury records to update the UI
   */
  const handleToggleContact = async () => {
    if (!athleteId || toggling) return;
    setToggling(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await toggleAthleteContactClearance(supabase, athleteId, user.id, !contactCleared);
      await loadDetail();
    } finally {
      setToggling(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Conditional UI: Loading State
  // ---------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="athlete-container">
        <p style={{ color: 'var(--text-muted)' }}>Loading athlete telemetry from Supabase...</p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Conditional UI: Not Found State
  // ---------------------------------------------------------------------------
  if (!detail?.profile) {
    return (
      <div className="athlete-container">
        <Link href="/portal/dashboard" className="athlete-back-link">
          ← Squad Roster
        </Link>
        <p style={{ color: 'var(--text-muted)' }}>Athlete record not found in database.</p>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Biometric & Telemetry Data Aggregation
  // ---------------------------------------------------------------------------
  const latestReadiness = detail.readinessLogs[0] ?? null;
  const latestBenchmark = detail.benchmarks[0] ?? null;
  const latestExecution = detail.executionLogs[0] ?? null;
  const zoneSamples = detail.telemetrySamples;

  // Filter heart rate zone samples into physiological training tiers
  const z1Count = zoneSamples.filter((s) => (s.hr_zone ?? 0) <= 2).length; // Aerobic / recovery (Zones 1-2)
  const z4Count = zoneSamples.filter((s) => s.hr_zone === 4).length;       // Anaerobic threshold (Zone 4)
  const z5Count = zoneSamples.filter((s) => s.hr_zone === 5).length;       // Maximum sprint capacity (Zone 5)

  return (
    <div className="athlete-container">
      {/* =======================================================================
          Header Section: Back link, Athlete name, Jersey #, Clearance badge, Actions
          ======================================================================= */}
      <div className="athlete-header">
        <div>
          <div className="athlete-title-row">
            <Link href="/portal/dashboard" className="athlete-back-link">
              ← Squad Roster
            </Link>
            <h1 className="athlete-name">
              {detail.profile.full_name}
              {detail.squadMember?.jersey_number ? ` #${detail.squadMember.jersey_number}` : ''}
            </h1>
            <span
              className={`athlete-status-badge ${
                contactCleared ? 'athlete-status-badge--cleared' : 'athlete-status-badge--critical'
              }`}
            >
              {contactCleared ? '● Full Contact Cleared' : '⚠️ Medical Non-Contact Hold'}
            </span>
          </div>
        </div>

        {/* Action Controls: Toggle Contact Clearance & Direct Messaging */}
        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
          <button
            type="button"
            disabled={toggling}
            onClick={handleToggleContact}
            className="athlete-action-btn"
          >
            {toggling
              ? 'Updating...'
              : contactCleared
                ? '🚫 Place on Non-Contact Hold'
                : '✅ Clear for Contact'}
          </button>
          <Link href="/portal/messages" className="athlete-msg-btn">
            💬 Direct Message
          </Link>
        </div>
      </div>

      {/* =======================================================================
          Summary KPI Card: Positional Unit, Body Mass/Height, HRV, Benchmark
          ======================================================================= */}
      <section className="athlete-summary-card">
        {/* Metric 1: Positional Assignment (Forwards or Backs) */}
        <div className="athlete-summary-metric">
          <div className="athlete-metric-label">Positional Unit</div>
          <div className="athlete-metric-value">
            {detail.athleteProfile?.position_group === 'forwards' ? 'Forwards' : 'Backs'} •{' '}
            {detail.athleteProfile?.primary_position ?? detail.squadMember?.position_title ?? 'Squad'}
          </div>
        </div>

        {/* Metric 2: Anthropometrics (Weight, Height, Body Mass Index) */}
        <div className="athlete-summary-metric">
          <div className="athlete-metric-label">Body Mass / Height</div>
          <div className="athlete-metric-value">
            {detail.athleteProfile
              ? `${detail.athleteProfile.weight_kg} kg • ${detail.athleteProfile.height_cm} cm (BMI ${detail.athleteProfile.bmi ?? '—'})`
              : 'Not recorded'}
          </div>
        </div>

        {/* Metric 3: Physiological Readiness (rMSSD HRV and overall Recovery %) */}
        <div className="athlete-summary-metric">
          <div className="athlete-metric-label">HRV (rMSSD) / Readiness</div>
          <div
            className="athlete-metric-value"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--status-cleared)' }}
          >
            {latestReadiness?.hrv_rmssd ? `${latestReadiness.hrv_rmssd} ms` : '—'}{' '}
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              ({latestReadiness?.recovery_score !== null && latestReadiness?.recovery_score !== undefined
                ? `${latestReadiness.recovery_score}% Score`
                : 'No log'})
            </span>
          </div>
        </div>

        {/* Metric 4: Physical Performance Benchmark (e.g., Bronco Test) */}
        <div className="athlete-summary-metric">
          <div className="athlete-metric-label">
            {latestBenchmark?.test_type ?? 'Rugby Benchmark'}
          </div>
          <div className="athlete-metric-value" style={{ fontFamily: 'var(--font-mono)' }}>
            {latestBenchmark?.result_seconds
              ? formatDurationSeconds(Number(latestBenchmark.result_seconds))
              : 'No benchmark logged'}
          </div>
        </div>
      </section>

      {/* =======================================================================
          Tab Navigation Bar: Switches between Biometrics, Injuries, and Workouts
          ======================================================================= */}
      <div className="athlete-tabs-bar">
        {[
          { key: 'biometrics', label: 'Heart Rate & Strain Telemetry' },
          { key: 'injuries', label: 'Collision & Return-to-Play Log' },
          { key: 'workouts', label: 'Prescribed Rugby Workouts' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key as 'biometrics' | 'injuries' | 'workouts')}
            className={`athlete-tab-btn ${activeTab === t.key ? 'athlete-tab-btn--active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* =======================================================================
          Tab Panels Content
          ======================================================================= */}
      <div className="athlete-tab-content">
        {/* Tab 1: Biometrics & Heart Rate Zone Distribution */}
        {activeTab === 'biometrics' && (
          <div>
            <h3 className="athlete-section-title">
              Telemetry Ingestion Summary ({zoneSamples.length} recent samples)
            </h3>
            <div className="athlete-zones-grid">
              <div className="athlete-zone-card">
                <div className="athlete-zone-label">Recovery Zones (Z1–Z2)</div>
                <div className="athlete-zone-value">{z1Count} samples</div>
              </div>
              <div className="athlete-zone-card">
                <div className="athlete-zone-label">Threshold (Z4)</div>
                <div className="athlete-zone-value" style={{ color: 'var(--accent-secondary)' }}>
                  {z4Count} samples
                </div>
              </div>
              <div className="athlete-zone-card">
                <div className="athlete-zone-label">Zone 5 (Latest Execution)</div>
                <div className="athlete-zone-value" style={{ color: 'var(--accent-primary)' }}>
                  {latestExecution?.zone5_duration_seconds
                    ? `${Math.round(latestExecution.zone5_duration_seconds / 60)} mins (${z5Count} live pts)`
                    : `${z5Count} samples`}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Injury Tracking & Return-To-Play (RTP) Protocol */}
        {activeTab === 'injuries' && (
          <div>
            <h3 className="athlete-section-title">Return to Play Protocol Tracker</h3>
            {detail.injuries.length === 0 ? (
              <div className="athlete-rtp-banner">
                No injury flags recorded • Full Contact Cleared
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {detail.injuries.map((inj) => (
                  <div
                    key={inj.id}
                    className="athlete-rtp-banner"
                    style={
                      inj.contact_cleared === false
                        ? { borderColor: 'var(--status-critical)', color: 'var(--status-critical)' }
                        : undefined
                    }
                  >
                    <strong>{inj.injury_name}</strong> ({inj.body_part}) — {inj.rtp_stage}
                    {inj.notes ? ` • ${inj.notes}` : ''}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Prescribed Microcycle Workouts */}
        {activeTab === 'workouts' && (
          <div>
            <h3 className="athlete-section-title">Scheduled &amp; Completed Rugby Sessions</h3>
            {detail.scheduledWorkouts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                No scheduled workouts assigned yet.
              </p>
            ) : (
              <ul className="athlete-workout-list">
                {detail.scheduledWorkouts.map((sw) => (
                  <li key={sw.id} className="athlete-workout-item">
                    <span>
                      <strong>{sw.microcycle_day}</strong>:{' '}
                      {sw.workout_templates?.title ?? 'Scheduled Session'} ({sw.scheduled_date})
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                      {sw.status ?? 'scheduled'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
