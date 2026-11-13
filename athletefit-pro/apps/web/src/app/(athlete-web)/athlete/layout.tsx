'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { getAthleteDashboardData } from '@athletefit/database';
import '../../../styles/coach-portal/layout.css';

function getInitials(name: string | null | undefined): string {
  if (!name) return 'AF';
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'AF'
  );
}

export default function AthleteWebLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [athleteName, setAthleteName] = useState<string>('Athlete');
  const [athleteRole, setAthleteRole] = useState<string>('Squad Athlete');
  const [clubName, setClubName] = useState<string>('Harlequins RFC');
  const [readinessLabel, setReadinessLabel] = useState<string>('Readiness: --%');
  const [readinessTone, setReadinessTone] = useState<string>('var(--text-muted)');
  const [openHold, setOpenHold] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    async function loadAthleteHeader() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;

      try {
        const payload = await getAthleteDashboardData(supabase, user.id);
        if (!active) return;
        if (payload.profile?.full_name) {
          setAthleteName(payload.profile.full_name);
        }
        if (payload.athleteProfile?.primary_position) {
          setAthleteRole(payload.athleteProfile.primary_position);
        } else if (payload.athleteProfile?.position_group) {
          setAthleteRole(payload.athleteProfile.position_group.toUpperCase());
        }
        if (payload.organization?.name) {
          setClubName(payload.organization.name);
        }

        const injury = (payload.openInjuries ?? []).find((i) => i.contact_cleared === false);
        setOpenHold(Boolean(injury));

        const latest = payload.readinessLogs[0];
        if (latest) {
          setReadinessLabel(
            `Readiness: ${latest.recovery_score ?? '--'}% (${latest.readiness_status ?? 'logged'})`
          );
          setReadinessTone(
            latest.readiness_status === 'optimal'
              ? 'var(--status-cleared)'
              : latest.readiness_status === 'attention'
                ? 'var(--status-warning)'
                : 'var(--status-critical)'
          );
        } else {
          setReadinessLabel('No readiness log');
        }
      } catch {
        if (active) setReadinessLabel('Connected');
      }
    }
    loadAthleteHeader();
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const navItems = [
    { label: 'Training Hub', href: '/athlete/dashboard', icon: '⚡', matchPrefix: '/athlete/dashboard' },
    { label: 'Workouts & History', href: '/athlete/workouts', icon: '🏋️', matchPrefix: '/athlete/workouts' },
    { label: 'Performance Analytics', href: '/athlete/analytics', icon: '📈', matchPrefix: '/athlete/analytics' },
    { label: 'My Devices', href: '/athlete/devices', icon: '⌚', matchPrefix: '/athlete/devices' },
    { label: 'Coach Messages', href: '/athlete/messages', icon: '💬', matchPrefix: '/athlete/messages' },
  ];

  return (
    <div className="portal-shell">
      {/* Left Navigation Sidebar */}
      <aside
        className="portal-sidebar"
        style={{
          width: isSidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        }}
      >
        <div className="portal-sidebar-inner">
          {/* Brand Header */}
          <div className="portal-brand-header">
            <Link href="/athlete/dashboard" className="portal-brand-link">
              <img
                src="/assets/logo.jpg"
                alt="AthleteFit Pro Logo"
                className="portal-brand-logo"
              />
              {!isSidebarCollapsed && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>
                    AthleteFit<span className="portal-brand-accent">PRO</span>
                  </span>
                  <span
                    style={{
                      fontSize: '0.625rem',
                      fontFamily: 'var(--font-mono)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      paddingBlock: '2px',
                      paddingInline: '5px',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--accent-primary)',
                      fontWeight: 700,
                    }}
                  >
                    ATHLETE
                  </span>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              aria-label="Toggle navigation sidebar"
              className="portal-sidebar-toggle"
            >
              {isSidebarCollapsed ? '▶' : '◀'}
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Athlete Portal navigation">
            <ul className="portal-nav-list">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(item.matchPrefix);
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`portal-nav-link ${isActive ? 'portal-nav-link--active' : ''}`}
                    >
                      <span aria-hidden="true" className="portal-nav-icon">{item.icon}</span>
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Athlete Profile Card & Logout */}
        <div className="portal-profile-card">
          {!isSidebarCollapsed && (
            <div className="portal-profile-row">
              <div
                className="portal-avatar"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--color-midnight-indigo)',
                }}
              >
                {getInitials(athleteName)}
              </div>
              <div className="portal-profile-info">
                <div className="portal-profile-name">{athleteName}</div>
                <div className="portal-profile-role">{athleteRole}</div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="portal-logout-link"
            style={{
              width: '100%',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
            }}
          >
            <span aria-hidden="true">🚪</span>
            {!isSidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="portal-main-col">
        {/* Sticky Top Header Bar */}
        <header className="portal-header">
          <div>
            <span className="portal-match-badge">
              <span className="portal-match-badge__accent">🏉 {clubName}</span>
            </span>
          </div>

          <div className="portal-header-right">
            {openHold ? (
              <span className="portal-alert-badge">
                <span aria-hidden="true">⚠️</span> Medical Hold Active
              </span>
            ) : null}

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{athleteName}</div>
              <div style={{ fontSize: '0.6875rem', color: readinessTone, fontFamily: 'var(--font-mono)' }}>
                {readinessLabel}
              </div>
            </div>

            <Link
              href="/athlete/workouts"
              className="portal-setup-btn"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <span>⚡</span>
              <span>Today&apos;s Workout</span>
            </Link>
          </div>
        </header>

        {/* Main Content Workspace */}
        <main className="portal-workspace">{children}</main>
      </div>
    </div>
  );
}
