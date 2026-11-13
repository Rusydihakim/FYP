'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { getAthleteDashboardData } from '@athletefit/database';

export default function AthleteWebLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [athleteName, setAthleteName] = useState<string>('Athlete');
  const [readinessLabel, setReadinessLabel] = useState<string>('Loading...');
  const [readinessTone, setReadinessTone] = useState<string>('var(--text-muted)');

  useEffect(() => {
    let active = true;
    async function loadHeader() {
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
    loadHeader();
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const navLinks = [
    { label: 'Training Hub', href: '/athlete/dashboard', icon: '⚡' },
    { label: 'Workouts & History', href: '/athlete/workouts', icon: '🏋️' },
    { label: 'Performance Analytics', href: '/athlete/analytics', icon: '📈' },
    { label: 'My Devices (View-Only)', href: '/athlete/devices', icon: '⌚' },
    { label: 'Coach Messages', href: '/athlete/messages', icon: '💬' },
  ];

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: 'var(--bg-app)', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          height: '64px',
          backgroundColor: 'color-mix(in oklab, var(--bg-surface), transparent 8%)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-divider)',
          paddingInline: 'var(--space-xl)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
          <Link
            href="/athlete/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-xs)',
              fontWeight: 800,
              fontSize: '1rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            <img
              src="/assets/logo.jpg"
              alt="AthleteFit Pro Logo"
              style={{
                width: '30px',
                height: '30px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-sm)',
                boxShadow: '0 0 8px color-mix(in oklab, var(--accent-primary), transparent 50%)',
              }}
            />
            <span>
              AthleteFit<span style={{ color: 'var(--accent-primary)' }}>PRO</span>
            </span>
            <span
              style={{
                fontSize: '0.6875rem',
                fontFamily: 'var(--font-mono)',
                backgroundColor: 'var(--bg-surface-elevated)',
                paddingBlock: '2px',
                paddingInline: '6px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--accent-primary)',
              }}
            >
              ATHLETE
            </span>
          </Link>

          <nav style={{ display: 'flex', gap: 'var(--space-xs)' }}>
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    paddingBlock: '0.375rem',
                    paddingInline: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8125rem',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                    backgroundColor: isActive
                      ? 'color-mix(in oklab, var(--accent-primary), transparent 88%)'
                      : 'transparent',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    transition: 'all 150ms ease',
                  }}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{athleteName}</div>
            <div style={{ fontSize: '0.6875rem', color: readinessTone, fontFamily: 'var(--font-mono)' }}>
              {readinessLabel}
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              backgroundColor: 'transparent',
              border: '1px solid var(--border-divider)',
              paddingBlock: '0.25rem',
              paddingInline: '0.625rem',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
            }}
          >
            Sign Out ➔
          </button>
        </div>
      </header>

      <main style={{ flex: 1, paddingBlock: 'var(--space-xl)', paddingInline: 'var(--space-xl)', maxWidth: '1400px', marginInline: 'auto', width: '100%', boxSizing: 'border-box' }}>
        {children}
      </main>
    </div>
  );
}
