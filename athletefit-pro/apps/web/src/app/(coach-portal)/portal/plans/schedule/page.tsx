'use client';

import React, { useEffect, useState } from 'react';
import '../../../../../styles/coach-portal/plan-schedule.css';
import { createClient } from '../../../../../lib/supabase/client';
import {
  getProgramAndSchedule,
  publishScheduleToUnit,
} from '@athletefit/database';

type ProgramBundle = Awaited<ReturnType<typeof getProgramAndSchedule>>;

export default function MatchSchedulePage() {
  const [selectedUnit, setSelectedUnit] = useState<'All' | 'Forwards' | 'Backs'>('All');
  const [bundle, setBundle] = useState<ProgramBundle>({
    programs: [],
    templates: [],
    scheduledWorkouts: [],
  });
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const data = await getProgramAndSchedule(supabase, user.id);
      setBundle(data);
      if (data.templates.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(data.templates[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
  }, []);

  const handleDispatch = async () => {
    if (dispatching) return;
    const targetTmpl =
      bundle.templates.find((t) => t.id === selectedTemplateId) ?? bundle.templates[0];
    if (!targetTmpl) {
      setDispatchNotice('Create a workout template in Plan Studio first.');
      return;
    }

    setDispatching(true);
    setDispatchNotice(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const today = new Date().toISOString().slice(0, 10);
      const count = await publishScheduleToUnit(supabase, {
        userId: user.id,
        unitFilter: selectedUnit,
        workoutTemplateId: targetTmpl.id,
        microcycleDay: targetTmpl.microcycle_day,
        scheduledDate: today,
      });
      setDispatchNotice(`✓ Dispatched "${targetTmpl.title}" to ${count} squad athletes.`);
      await loadSchedule();
    } catch (err: unknown) {
      setDispatchNotice(err instanceof Error ? err.message : 'Failed to dispatch schedule.');
    } finally {
      setDispatching(false);
    }
  };

  const filteredTemplates = bundle.templates.filter((t) => {
    if (selectedUnit === 'All') return true;
    if (selectedUnit === 'Forwards') return t.target_unit === 'forwards' || t.target_unit === 'neutral';
    return t.target_unit === 'backs' || t.target_unit === 'neutral';
  });

  return (
    <div className="schedule-container">
      <div className="schedule-header">
        <div>
          <span className="schedule-screen-tag">
            [SCREEN W-06] MATCH-WEEK MASTER CALENDAR &amp; DISPATCH
          </span>
          <h1 className="schedule-title">Weekly Rugby Microcycle</h1>
        </div>

        <div className="schedule-actions">
          <div className="schedule-unit-toggle">
            {(['All', 'Forwards', 'Backs'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setSelectedUnit(u)}
                className={`schedule-unit-btn ${selectedUnit === u ? 'schedule-unit-btn--active' : ''}`}
              >
                {u}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={dispatching}
            onClick={handleDispatch}
            className={`schedule-dispatch-btn ${dispatchNotice ? 'schedule-dispatch-btn--dispatched' : ''}`}
          >
            {dispatching
              ? 'Dispatching...'
              : '📲 Publish Selected Template to Squad'}
          </button>
        </div>
      </div>

      {dispatchNotice ? (
        <p style={{ color: 'var(--status-cleared)', fontSize: '0.875rem', fontWeight: 600 }}>
          {dispatchNotice}
        </p>
      ) : null}

      <div className="schedule-grid">
        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading training templates...</p>
        ) : filteredTemplates.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No templates found for {selectedUnit}.</p>
        ) : (
          filteredTemplates.map((tmpl) => {
            const isSelected = tmpl.id === selectedTemplateId;
            return (
              <button
                type="button"
                key={tmpl.id}
                onClick={() => setSelectedTemplateId(tmpl.id)}
                style={{ textAlign: 'left', cursor: 'pointer' }}
                className={`schedule-day-card ${isSelected ? 'schedule-day-card--active' : ''}`}
              >
                {isSelected ? (
                  <span className="schedule-active-tag">Selected for Dispatch</span>
                ) : null}

                <div>
                  <div className="schedule-day-header">
                    <span className="schedule-day-code">{tmpl.microcycle_day}</span>
                    <span className="schedule-day-name">Day {tmpl.day_number}</span>
                  </div>
                  <div className="schedule-day-focus">{tmpl.title}</div>
                </div>

                <div className="schedule-day-footer">
                  <span>Pillar: {tmpl.focus_pillar}</span>
                  <span>Unit: {tmpl.target_unit ?? 'neutral'}</span>
                </div>
              </button>
            );
          })
        )}
      </div>

      <section style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          Dispatched Squad Assignments ({bundle.scheduledWorkouts.length})
        </h2>
        {bundle.scheduledWorkouts.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            No sessions scheduled yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {bundle.scheduledWorkouts.map((sw) => (
              <div
                key={sw.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  backgroundColor: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-divider)',
                  fontSize: '0.875rem',
                }}
              >
                <span>
                  <strong>{sw.profiles?.full_name ?? sw.athlete_id}</strong> • {sw.microcycle_day} ({sw.scheduled_date})
                </span>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                  {sw.status ?? 'scheduled'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
