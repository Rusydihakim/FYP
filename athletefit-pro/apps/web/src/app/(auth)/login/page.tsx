'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import '../../../styles/auth/login.css';
import { createClient } from '../../../lib/supabase/client';

type PortalRole = 'athlete' | 'coach';

const WAVEFORM_PATH =
  'M 0 45 L 70 45 L 85 30 L 100 58 L 120 45 L 170 45 L 185 10 L 195 82 L 210 32 L 225 45 L 290 45 L 305 28 L 318 60 L 332 45 L 400 45 L 415 8 L 425 84 L 440 28 L 455 45 L 530 45 L 545 32 L 560 56 L 575 45 L 620 45 L 635 12 L 645 80 L 660 30 L 675 45 L 700 45';

export default function UnifiedPortalGatewayPage() {
  const router = useRouter();
  const [role, setRole] = useState<PortalRole>('athlete');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [totpDigits, setTotpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(60);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 60));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTimer = `0${Math.floor(timeLeft / 60)}:${timeLeft % 60 < 10 ? '0' : ''}${timeLeft % 60}`;

  const handleRoleSwitch = (nextRole: PortalRole) => {
    setRole(nextRole);
    setAuthError(null);
  };

  const handleTotpChange = (index: number, value: string) => {
    const sanitized = value.replace(/\D/g, '').slice(-1);
    setTotpDigits((prev) => {
      const next = [...prev];
      next[index] = sanitized;
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setAuthError(error?.message ?? 'Invalid club credentials.');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      const resolvedRole = profile?.role ?? (role === 'coach' ? 'coach' : 'athlete');
      const isStaff = ['coach', 'head_coach', 'physio', 'admin'].includes(resolvedRole);

      router.push(isStaff ? '/portal/dashboard' : '/athlete/dashboard');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach authentication service.';
      setAuthError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const isAthlete = role === 'athlete';

  return (
    <div className="gateway-page">
      <header className="gateway-topbar">
        <div className="gateway-brand-group">
          <div className="gateway-brand-mark">
            <img
              src="/assets/logo.jpg"
              alt="AthleteFit Pro Logo"
              className="gateway-logo-sm"
            />
            <span>
              AthleteFit<span className="gateway-brand-accent">PRO</span>
            </span>
          </div>
        </div>
      </header>

      <main className="gateway-split-grid">
        <section className="gateway-showcase">
          <div className="gateway-glow-primary" aria-hidden="true" />
          <div className="gateway-glow-secondary" aria-hidden="true" />

          <div className="gateway-showcase-content">
            <div>
              <h1 className="gateway-headline">
                Elite Rugby Telemetry &amp; Performance Portal
              </h1>
              <p className="gateway-subheadline">
                Direct synaptic bridge between high-performance coaching staff, sports
                science diagnostics, and squad match-day readiness.
              </p>
            </div>

            <div className="gateway-telemetry-card">
              <div className="gateway-telemetry-header">
                <div className="gateway-telemetry-title-group">
                  <span className="gateway-telemetry-icon" aria-hidden="true">⚡</span>
                  <div>
                    <h2 className="gateway-telemetry-title">Squad Neuromuscular &amp; ANS Buffer</h2>
                    <p className="gateway-telemetry-subtitle">
                      Live Supabase Telemetry Synchronization (Z1 - Z5 Bio-Rhythm)
                    </p>
                  </div>
                </div>
                <div className="gateway-ingest-badge">
                  <span className="gateway-pulse-dot" aria-hidden="true" />
                  <span>LIVE DB SYNC</span>
                </div>
              </div>

              <div className="gateway-waveform-box">
                <div className="gateway-waveform-meta">
                  <span>VENTRICULAR IMPULSE POLARITY [ECG/ANS]</span>
                  <span className="gateway-waveform-sync">AUTHENTICATED ACCESS REQUIRED</span>
                </div>

                <svg className="gateway-waveform-svg" fill="none" preserveAspectRatio="none" role="img" viewBox="0 0 700 90">
                  <title>Telemetry ECG reference waveform</title>
                  <line className="gateway-waveform-gridline" x1="0" x2="700" y1="22.5" y2="22.5" />
                  <line className="gateway-waveform-gridline" x1="0" x2="700" y1="45" y2="45" />
                  <line className="gateway-waveform-gridline" x1="0" x2="700" y1="67.5" y2="67.5" />
                  <path d={WAVEFORM_PATH} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.28" strokeWidth="4" />
                  <path d={WAVEFORM_PATH} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                </svg>

                <div className="gateway-waveform-meta">
                  <span>● Zone 1–5 HR Architecture</span>
                  <span>Wearable Webhook Ready</span>
                  <span className="gateway-waveform-peak">RLS Protected Vault</span>
                </div>
              </div>
            </div>

            <footer className="gateway-compliance-footer">
              <div className="gateway-compliance-cert">
                <span aria-hidden="true">✓</span>
                <span>World Rugby Concussion Protocol Tier-1 Ready</span>
              </div>
            </footer>
          </div>
        </section>

        <section className="gateway-auth-panel">
          <div className="gateway-auth-container">
            <div className="gateway-brand-card">
              <img
                src="/assets/logo.jpg"
                alt="AthleteFit Pro Emblem"
                className="gateway-logo-lg"
              />
              <div>
                <div className="gateway-brand-title">
                  <span>AthleteFit</span>
                  <span className="gateway-brand-accent">PRO</span>
                </div>
                <div className="gateway-brand-tagline">
                  Elevate Your Performance
                </div>
              </div>
            </div>

            <div className="gateway-role-switcher" role="group" aria-label="Portal Role Selection">
              <button
                type="button"
                className="gateway-role-tab"
                data-role="athlete"
                aria-pressed={isAthlete}
                onClick={() => handleRoleSwitch('athlete')}
              >
                <span aria-hidden="true">🏃</span>
                <span>Athlete Portal</span>
              </button>
              <button
                type="button"
                className="gateway-role-tab"
                data-role="coach"
                aria-pressed={!isAthlete}
                onClick={() => handleRoleSwitch('coach')}
              >
                <span aria-hidden="true">🪪</span>
                <span>Coach / Medical</span>
              </button>
            </div>

            <div className="gateway-form-header">
              <div className="gateway-accreditation-tag" data-role={role}>
                <span className="gateway-pulse-dot" aria-hidden="true" />
                <span>{isAthlete ? 'ATHLETE ACCREDITATION SYSTEM' : 'COACHING COMMAND & MEDICAL CONSOLE'}</span>
              </div>
              <h2 className="gateway-form-title">
                {isAthlete ? 'Sign In to Athlete Portal' : 'Staff & Diagnostics Sign In'}
              </h2>
              <p className="gateway-form-description">
                {isAthlete
                  ? 'Access your assigned training schedule, match-day readiness benchmarks, and wearable telemetry streams.'
                  : 'High-performance director, S&C staff, and sports science laboratory command center.'}
              </p>
            </div>

            {authError ? (
              <div
                role="alert"
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(248, 113, 113, 0.14)',
                  border: '1px solid var(--status-critical)',
                  color: 'var(--status-critical)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                }}
              >
                {authError}
              </div>
            ) : null}

            <form className="gateway-form" action="/login" method="POST" onSubmit={handleSubmit}>
              <div className="gateway-field-group">
                <div className="gateway-label-row">
                  <label className="gateway-label" htmlFor="user-email">
                    Club Domain ID / Squad Email
                  </label>
                  <span className="gateway-domain-badge" data-role={role}>
                    {isAthlete ? 'ATHLETE AUTH' : 'STAFF-AUTH: ELEVATED'}
                  </span>
                </div>
                <div className="gateway-input-wrapper">
                  <span className="gateway-input-icon" aria-hidden="true">@</span>
                  <input
                    id="user-email"
                    name="email"
                    type="email"
                    className="gateway-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isAthlete ? 'athlete@club.com' : 'coach@club.com'}
                    autoComplete="username"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    required
                  />
                </div>
              </div>

              <div className="gateway-field-group">
                <div className="gateway-label-row">
                  <label className="gateway-label" htmlFor="user-pass">
                    Master Password / Passkey
                  </label>
                </div>
                <div className="gateway-input-wrapper">
                  <span className="gateway-input-icon" aria-hidden="true">🔑</span>
                  <input
                    id="user-pass"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    className="gateway-input gateway-input--password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="gateway-pass-toggle"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    <span aria-hidden="true">{showPassword ? '🙈' : '👁'}</span>
                  </button>
                </div>
              </div>

              {!isAthlete ? (
                <fieldset className="gateway-secondary-box gateway-secondary-fieldset">
                  <div className="gateway-secondary-header">
                    <legend className="gateway-secondary-title">
                      <span aria-hidden="true">🛡️</span>
                      <span>Staff 2FA Token (Optional)</span>
                    </legend>
                    <span className="gateway-secondary-status gateway-secondary-status--timer">
                      <span className="gateway-pulse-dot" aria-hidden="true" />
                      <span>Window: {formattedTimer}</span>
                    </span>
                  </div>
                  <div className="gateway-totp-grid" role="group" aria-label="2FA token digits">
                    {totpDigits.map((digit, index) => (
                      <input
                        key={index}
                        name={`totpDigit${index + 1}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`2FA digit ${index + 1} of 6`}
                        className="gateway-totp-input"
                        value={digit}
                        onChange={(e) => handleTotpChange(index, e.target.value)}
                      />
                    ))}
                  </div>
                </fieldset>
              ) : null}

              <button
                type="submit"
                className="gateway-submit-btn"
                data-role={role}
                disabled={isLoading}
              >
                <span>
                  {isLoading
                    ? 'Authenticating...'
                    : isAthlete
                      ? 'Enter AthleteFit Pro Portal'
                      : 'Sign In to Staff Command'}
                </span>
                <span aria-hidden="true">➔</span>
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
