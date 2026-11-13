'use client';

/**
 * ==============================================================================
 * AthleteFit Pro — Coach Portal Shell Layout
 * ==============================================================================
 * Function & Purpose:
 * 1. Persistent Navigation Shell: Provides the global sidebar navigation, branding,
 *    and collapsible menu across all coach desktop modules (W-01 to W-09).
 * 2. Coach Authentication & Organization Context: Asynchronously identifies the signed-in
 *    coach via Supabase Auth, retrieves their staff role, name, and squad context.
 * 3. Dynamic Roster Routing: Resolves the first athlete ID from the database to enable
 *    one-click routing into the squad roster inspection view.
 * 4. Responsive Workspace Separation: Houses the top status bar and creates generous,
 *    standardized spacing between the sticky sidebar and main application pages.
 * ==============================================================================
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { getCoachOrganizationContext } from '@athletefit/database';
import '../../../styles/coach-portal/layout.css';

/**
 * Helper function: Extract uppercase initials from coach's full name for avatar display
 * @param name - The coach's full name (e.g., "John Smith")
 * @returns 2-letter uppercase initials string (e.g., "JS") or fallback "AF"
 */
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

  // State: Sidebar expanded/collapsed toggle state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // State: Authenticated coach profile details
  const [coachName, setCoachName] = useState<string>('Coaching Staff');
  const [coachRole, setCoachRole] = useState<string>('Performance Portal');

  // State: Dynamic href pointing to the first athlete in the roster (defaults to dashboard if roster empty)
  const [firstAthleteHref, setFirstAthleteHref] = useState<string>('/portal/dashboard');

  /**
   * Effect Hook: Fetches current authenticated coach and organization context from Supabase
   * - Retrieves current Supabase session user
   * - Fetches organization staff record and roster list
   * - Populates coach identity and dynamic squad roster navigation link
   */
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

  /**
   * Handler: Sign Out
   * Signs the current coach out of Supabase Auth and redirects to the login screen
   */
  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  /**
   * Navigation links definition for the Coach Desktop Portal
   * Includes icons, path, and active matching rules
   */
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
      {/* =========================================================================
          Sticky Navigation Sidebar: Brand logo, navigation menu, profile & signout
          ========================================================================= */}
      <aside
        className="portal-sidebar"
        style={{
          width: isSidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        }}
      >
        <div className="portal-sidebar-inner">
          {/* Brand header with logo and toggle button */}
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

          {/* Nav Items List */}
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

        {/* Coach profile summary card & Logout button */}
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

      {/* =========================================================================
          Main Workspace Column: Header Bar and Page Content
          ========================================================================= */}
      <div className="portal-main-col">
        {/* Top Header: Holds global actions like Club Setup */}
        <header className="portal-header">
          <div className="portal-header-right">
            <Link href="/portal/onboarding" className="portal-setup-btn">
              + Club Setup
            </Link>
          </div>
        </header>

        {/* Page Content: Padded workspace area separated from sidebar */}
        <main className="portal-content portal-workspace">{children}</main>
      </div>
    </div>
  );
}
