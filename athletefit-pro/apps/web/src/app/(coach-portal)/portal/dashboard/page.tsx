'use client';

/**
 * ==============================================================================
 * AthleteFit Pro — Screen W-03: Desktop Squad Command Dashboard
 * ==============================================================================
 * Function & Purpose of this Page:
 * 1. Match-Day Operational Overview: Provides head coaches and S&C staff with a high-level
 *    command center displaying team readiness prior to match kickoff.
 * 2. Real-Time Kickoff Countdown: Computes and renders a live dynamic countdown timer
 *    targeting the upcoming Saturday 15:00 (3:00 PM) match fixture.
 * 3. KPI Metrics Aggregation:
 *    - Squad Availability Percentage: Ratio of full-contact cleared players to total roster.
 *    - Positional Unit Readiness: Daily readiness averages split by Forwards vs. Backs.
 *    - Medical & RTP Holds: Real-time count of players undergoing return-to-play concussion protocols.
 * 4. Interactive Squad Roster Table: Displays live athlete records with positional filtering
 *    ('All' | 'Forwards' | 'Backs'), status pills, readiness scores, and deep-link inspection.
 * ==============================================================================
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import '../../../../styles/coach-portal/dashboard.css';
import { createClient } from '../../../../lib/supabase/client';
import {
  getCoachOrganizationContext,
  type OrganizationSummary,
  type RosterAthleteRow,
} from '@athletefit/database';

/**
 * Helper function: Calculates the Unix timestamp (milliseconds) for the upcoming Saturday at 15:00.
 * If the current time has passed this week's Saturday kickoff, advances to the next Saturday.
 * @returns Timestamp in milliseconds
 */
function getNextKickoffTime(): number {
  const now = new Date();
  const daysUntilSaturday = (6 - now.getDay() + 7) % 7;
  const kickoff = new Date(now);
  kickoff.setDate(now.getDate() + daysUntilSaturday);
  kickoff.setHours(15, 0, 0, 0);
  if (kickoff.getTime() <= now.getTime()) {
    kickoff.setDate(kickoff.getDate() + 7);
  }
  return kickoff.getTime();
}

/**
 * Helper function: Formats total remaining seconds into HH:MM:SS format.
 * Example: 3665 -> "01:01:05"
 * @param totalSeconds - Remaining duration in seconds
 * @returns Formatted HH:MM:SS clock string
 */
function formatCountdown(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function SquadCommandDashboard() {
  // ---------------------------------------------------------------------------
  // Component State Variables
  // ---------------------------------------------------------------------------
  // Active positional unit filter for the roster table
  const [filterUnit, setFilterUnit] = useState<'All' | 'Forwards' | 'Backs'>('All');

  // Real-time remaining seconds until match kickoff
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  // Authenticated club organization metadata (name, invite code, timezone)
  const [organization, setOrganization] = useState<OrganizationSummary | null>(null);

  // Squad roster athletes list with biometric readiness and clearance status
  const [roster, setRoster] = useState<RosterAthleteRow[]>([]);

  // Loading state while fetching initial data from Supabase
  const [loading, setLoading] = useState<boolean>(true);

  // Error message for database lookup failures
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  /**
   * Effect Hook 1: Real-time kickoff countdown timer
   * Calculates the target Saturday kickoff timestamp and decrements the remaining
   * seconds every 1000ms. Cleans up the interval on component unmount.
   */
  useEffect(() => {
    const kickoffMs = getNextKickoffTime();
    const updateRemaining = () => {
      setRemainingSeconds(Math.max(0, Math.floor((kickoffMs - Date.now()) / 1000)));
    };
    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, []);

  /**
   * Effect Hook 2: Asynchronously queries Supabase for coach organization context
   * Fetches club organization data and the active squad athlete roster.
   */
  useEffect(() => {
    let active = true;
    async function loadSquad() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          if (active) setErrorMsg('Please sign in to load squad telemetry.');
          return;
        }
        const ctx = await getCoachOrganizationContext(supabase, user.id);
        if (!active) return;
        setOrganization(ctx.organization);
        setRoster(ctx.roster);
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load squad roster.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSquad();
    return () => {
      active = false;
    };
  }, []);

  // ---------------------------------------------------------------------------
  // Squad Statistical Computations
  // ---------------------------------------------------------------------------
  // Filtered athlete array based on selected Positional Unit tab
  const filteredPlayers = roster.filter(
    (p) => filterUnit === 'All' || p.unit === filterUnit
  );

  // Availability metrics: Count of cleared players vs players with medical holds
  const clearedCount = roster.filter((p) => p.contactCleared && p.status !== 'critical').length;
  const criticalCount = roster.filter((p) => !p.contactCleared || p.status === 'critical').length;
  const availabilityPct =
    roster.length > 0 ? ((clearedCount / roster.length) * 100).toFixed(1) : '0.0';

  /**
   * Helper function: Computes the mean readiness score (%) for a given positional unit ('Forwards' | 'Backs')
   * @param unit - Target positional unit
   * @returns Average score integer (0-100) or null if no athlete logs exist
   */
  const unitAvgReadiness = (unit: 'Forwards' | 'Backs') => {
    const scores = roster
      .filter((p) => p.unit === unit && p.readinessScore !== null)
      .map((p) => p.readinessScore as number);
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
  };

  const forwardsAvg = unitAvgReadiness('Forwards');
  const backsAvg = unitAvgReadiness('Backs');

  return (
    <div className="dashboard-container">
      {/* =======================================================================
          Header Section: Dashboard Title & Match-Week Schedule Button
          ======================================================================= */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Match-Day Operational Hub</h1>
        </div>
        <div>
          <Link href="/portal/plans/schedule" className="dashboard-schedule-btn">
            <span>📅 Publish Match-Week Schedule</span>
          </Link>
        </div>
      </div>

      {/* =======================================================================
          Kickoff Countdown Banner: Live hours/timer to the upcoming match whistle
          ======================================================================= */}
      <section className="dashboard-countdown-banner">
        <div className="dashboard-countdown-left">
          <div className="dashboard-countdown-heading">
            <span className="dashboard-countdown-icon">🏉</span>
            <span className="dashboard-countdown-title">
              {remainingSeconds !== null
                ? `${Math.floor(remainingSeconds / 3600)} Hours to Kickoff`
                : 'Countdown to Kickoff'}{' '}
              {organization ? `— ${organization.name}` : ''}
            </span>
          </div>
          <p className="dashboard-countdown-desc">
            {organization
              ? `Club Invite Code: ${organization.inviteCode} • Timezone: ${organization.clubTimezone ?? 'UTC'} • Live database telemetry`
              : 'Loading club fixture telemetry...'}
          </p>
        </div>

        <div className="dashboard-countdown-timer">
          <div className="dashboard-countdown-digits">
            {remainingSeconds !== null ? formatCountdown(remainingSeconds) : '--:--:--'}
          </div>
          <div className="dashboard-countdown-label">Countdown to Whistle</div>
        </div>
      </section>

      {/* =======================================================================
          KPI Metrics Grid: Squad Availability, Unit Readiness, and Medical Holds
          ======================================================================= */}
      <section className="dashboard-kpi-grid">
        {/* Metric 1: Squad Availability */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-label">Squad Availability</div>
          <div className="dashboard-kpi-value dashboard-kpi-value--cleared">
            {clearedCount} / {roster.length}
          </div>
          <div className="dashboard-kpi-meta">
            {availabilityPct}% Cleared for match roster
          </div>
        </div>

        {/* Metric 2: Forwards Positional Readiness */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-label">Forwards Unit Readiness</div>
          <div className="dashboard-kpi-value dashboard-kpi-value--accent">
            {forwardsAvg !== null ? `${forwardsAvg}%` : '—'}
          </div>
          <div className="dashboard-kpi-meta">Latest daily readiness logs average</div>
        </div>

        {/* Metric 3: Backs Positional Readiness */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-label">Backs Unit Readiness</div>
          <div className="dashboard-kpi-value dashboard-kpi-value--orchid">
            {backsAvg !== null ? `${backsAvg}%` : '—'}
          </div>
          <div className="dashboard-kpi-meta">Latest daily readiness logs average</div>
        </div>

        {/* Metric 4: Concussion & Return-to-Play Medical Holds */}
        <div className="dashboard-kpi-card">
          <div className="dashboard-kpi-label" style={{ color: 'var(--status-critical)' }}>
            Concussion &amp; RTP Hold
          </div>
          <div className="dashboard-kpi-value dashboard-kpi-value--critical">
            {criticalCount} {criticalCount === 1 ? 'Player' : 'Players'}
          </div>
          <div className="dashboard-kpi-meta dashboard-kpi-meta--critical">
            Active non-contact medical clearance hold
          </div>
        </div>
      </section>

      {/* =======================================================================
          Squad Roster Section: Positional Filters and Detailed Athlete Table
          ======================================================================= */}
      <section className="dashboard-roster-card">
        <div className="dashboard-roster-header">
          <h2 className="dashboard-roster-title">
            Active Squad Roster &amp; Biometric Readiness
          </h2>

          {/* Unit Toggle Filters: All, Forwards, Backs */}
          <div className="dashboard-unit-toggle">
            {(['All', 'Forwards', 'Backs'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setFilterUnit(unit)}
                className={`dashboard-unit-btn ${filterUnit === unit ? 'dashboard-unit-btn--active' : ''}`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

        {/* Error notification banner if Supabase query failed */}
        {errorMsg ? (
          <p style={{ color: 'var(--status-critical)', fontSize: '0.875rem' }}>{errorMsg}</p>
        ) : null}

        {/* Roster Table */}
        <div className="dashboard-table-wrapper">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th className="dashboard-th">Jersey</th>
                <th className="dashboard-th">Player</th>
                <th className="dashboard-th">Unit / Position</th>
                <th className="dashboard-th">Readiness</th>
                <th className="dashboard-th">Status</th>
                <th className="dashboard-th">Last HSR</th>
                <th className="dashboard-th" style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="dashboard-td" style={{ color: 'var(--text-muted)' }}>
                    Loading squad roster from Supabase...
                  </td>
                </tr>
              ) : filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="dashboard-td" style={{ color: 'var(--text-muted)' }}>
                    No squad athletes found in the database for this unit.
                  </td>
                </tr>
              ) : (
                filteredPlayers.map((player) => (
                  <tr key={player.id}>
                    {/* Jersey Number */}
                    <td className="dashboard-td" style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      #{player.jerseyNumber || '—'}
                    </td>
                    {/* Player Full Name with link */}
                    <td className="dashboard-td">
                      <Link href={`/portal/athletes/${player.id}`} className="dashboard-player-link">
                        {player.fullName}
                      </Link>
                    </td>
                    {/* Positional Unit & Role */}
                    <td className="dashboard-td" style={{ color: 'var(--text-muted)' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{player.unit}:</span>{' '}
                      {player.positionTitle}
                    </td>
                    {/* Readiness Score with dynamic color-coding */}
                    <td className="dashboard-td" style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {player.readinessScore !== null ? (
                        <span
                          style={{
                            color:
                              player.readinessScore >= 80
                                ? 'var(--status-cleared)'
                                : player.readinessScore >= 50
                                  ? 'var(--status-modified)'
                                  : 'var(--status-critical)',
                          }}
                        >
                          {player.readinessScore}%
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>No log</span>
                      )}
                    </td>
                    {/* Medical / Contact Clearance Status Pill */}
                    <td className="dashboard-td">
                      <span
                        className={`dashboard-status-pill ${
                          player.status === 'cleared'
                            ? 'dashboard-status-pill--cleared'
                            : player.status === 'modified'
                              ? 'dashboard-status-pill--modified'
                              : 'dashboard-status-pill--critical'
                        }`}
                      >
                        ● {player.status}
                      </span>
                    </td>
                    {/* High Speed Running (HSR) Volume in Meters */}
                    <td className="dashboard-td" style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {player.lastHsrMeters}m
                    </td>
                    {/* Action link to individual player inspection */}
                    <td className="dashboard-td" style={{ textAlign: 'right' }}>
                      <Link href={`/portal/athletes/${player.id}`} className="dashboard-inspect-btn">
                        Inspect →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
