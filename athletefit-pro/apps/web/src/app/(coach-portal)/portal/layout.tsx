'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { getCoachOrganizationContext } from '@athletefit/database';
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

export default function CoachPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [coachName, setCoachName] = useState<string>('Coaching Staff');
  const [coachRole, setCoachRole] = useState<string>('Performance Portal');
  const [firstAthleteHref, setFirstAthleteHref] = useState<string>('/portal/dashboard');

  useEffect(() => {
    let active = true;
    async function loadCoachHeader() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;

      try {
        const ctx = await getCoachOrganizationContext(supabase, user.id);
        if (!active) return;
        const selfStaff = ctx.staff.find((s) => s.userId === user.id);
        if (selfStaff) {
          setCoachName(selfStaff.fullName);
          setCoachRole((selfStaff.role ?? 'coach').replace('_', ' ').toUpperCase());
        }
        if (ctx.roster.length > 0) {
          setFirstAthleteHref(`/portal/athletes/${ctx.roster[0].id}`);
        }
      } catch {
        // Keep neutral header labels if profile lookup fails
      }
    }
    loadCoachHeader();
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
    { label: 'Dashboard', href: '/portal/dashboard', icon: '📊', matchPrefix: '/portal/dashboard' },
    { label: 'Squad Roster', href: firstAthleteHref, icon: '👥', matchPrefix: '/portal/athletes' },
    { label: 'Plan Builder', href: '/portal/plans/builder', icon: '⚡', matchPrefix: '/portal/plans/builder' },
    { label: 'Match Schedule', href: '/portal/plans/schedule', icon: '📅', matchPrefix: '/portal/plans/schedule' },
    { label: 'Telemetry Audit', href: '/portal/analytics', icon: '📈', matchPrefix: '/portal/analytics' },
    { label: 'Video & Chat', href: '/portal/messages', icon: '💬', matchPrefix: '/portal/messages' },
    { label: 'Club Settings', href: '/portal/settings', icon: '⚙️', matchPrefix: '/portal/settings' },
  ];

  return (
    <div className="portal-shell">
      <aside
        className="portal-sidebar"
        style={{
          width: isSidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        }}
      >
        <div className="portal-sidebar-inner">
          <div className="portal-brand-header">
            <Link href="/portal/dashboard" className="portal-brand-link">
              <img
                src="/assets/logo.jpg"
                alt="AthleteFit Pro Logo"
                className="portal-brand-logo"
              />
              {!isSidebarCollapsed && (
                <span>
                  AthleteFit<span className="portal-brand-accent">PRO</span>
                </span>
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

          <nav aria-label="Coach Portal navigation">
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

        <div className="portal-profile-card">
          {!isSidebarCollapsed && (
            <div className="portal-profile-row">
              <div className="portal-avatar">{getInitials(coachName)}</div>
              <div className="portal-profile-info">
                <div className="portal-profile-name">{coachName}</div>
                <div className="portal-profile-role">{coachRole}</div>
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

      <div className="portal-main-col">
        <header className="portal-header">
          <div className="portal-header-right">
            <Link href="/portal/onboarding" className="portal-setup-btn">
              + Club Setup
            </Link>
          </div>
        </header>

        <main className="portal-content">{children}</main>
      </div>
    </div>
  );
}
