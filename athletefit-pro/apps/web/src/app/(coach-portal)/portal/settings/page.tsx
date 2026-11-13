'use client';

import React, { useEffect, useState } from 'react';
import '../../../../styles/coach-portal/settings.css';
import { createClient } from '../../../../lib/supabase/client';
import {
  getCoachOrganizationContext,
  getSquadTelemetryOverview,
  type StaffMemberRow,
} from '@athletefit/database';

export default function ClubSettingsPage() {
  const [staff, setStaff] = useState<StaffMemberRow[]>([]);
  const [providers, setProviders] = useState<Array<{ name: string; count: number; latest: string | null }>>([]);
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
        const [ctx, telemetry] = await Promise.all([
          getCoachOrganizationContext(supabase, user.id),
          getSquadTelemetryOverview(supabase, user.id),
        ]);
        if (!active) return;
        setStaff(ctx.staff);

        const knownProviders = ['whoop', 'fitbit', 'garmin', 'apple_health'];
        setProviders(
          knownProviders.map((prov) => {
            const matching = telemetry.auditLogs.filter((l) => l.provider === prov);
            return {
              name: prov,
              count: matching.length,
              latest: matching[0]?.sync_completed_at ?? null,
            };
          })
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

  return (
    <div className="settings-container">
      <div className="settings-header">
        <span className="settings-screen-tag">
          [SCREEN W-09] CLUB SETTINGS, STAFF ROLES &amp; API CREDENTIALS
        </span>
        <h1 className="settings-title">Club Staff &amp; System Integrations</h1>
      </div>

      <section className="settings-card">
        <h2 className="settings-card-title">Staff Permissions</h2>
        <div className="settings-table-wrapper">
          <table className="settings-table">
            <thead>
              <tr>
                <th className="settings-th">Staff Member</th>
                <th className="settings-th">Role</th>
                <th className="settings-th">Email</th>
                <th className="settings-th">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="settings-td" style={{ color: 'var(--text-muted)' }}>
                    Loading staff directory from database...
                  </td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan={4} className="settings-td" style={{ color: 'var(--text-muted)' }}>
                    No staff members found in club organization.
                  </td>
                </tr>
              ) : (
                staff.map((member) => (
                  <tr key={member.userId}>
                    <td className="settings-td settings-td--name">{member.fullName}</td>
                    <td className="settings-td">{member.role}</td>
                    <td className="settings-td settings-td--desc">{member.email}</td>
                    <td className="settings-td settings-td--status">
                      {member.isActive ? '● Active' : '○ Inactive'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="settings-card">
        <h2 className="settings-card-title">Wearable Fleet Sync Endpoints &amp; Audit History</h2>
        <div className="settings-integrations-grid">
          {providers.map((p) => (
            <div key={p.name} className="settings-integration-card">
              <div className="settings-integration-name">{p.name.toUpperCase()}</div>
              <div className="settings-integration-endpoint">/api/wearables/{p.name}</div>
              <div className="settings-integration-status">
                {p.count > 0
                  ? `✓ ${p.count} syncs logged (${p.latest ? new Date(p.latest).toLocaleDateString() : ''})`
                  : '✓ Webhook Listening (0 logs yet)'}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
