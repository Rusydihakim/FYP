'use client';

import React, { useEffect, useState } from 'react';
import '../../../../../styles/coach-portal/plan-builder.css';
import { createClient } from '../../../../../lib/supabase/client';
import { getExerciseCatalog, saveWorkoutTemplate } from '@athletefit/database';

interface CatalogRow {
  id: string;
  name: string;
  category: string;
  positional_bias: string | null;
}

interface CanvasExercise {
  exerciseId: string;
  name: string;
  category: string;
  sets: number;
  repsLabel: string;
  rpe: number;
}

export default function PlanBuilderPage() {
  const [catalog, setCatalog] = useState<CatalogRow[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [templateTitle, setTemplateTitle] = useState('MD-2 Explosive Power Block');
  const [microcycleDay, setMicrocycleDay] = useState('MD-2');
  const [targetUnit, setTargetUnit] = useState<'forwards' | 'backs' | 'neutral'>('neutral');
  const [builderCanvas, setBuilderCanvas] = useState<CanvasExercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      const supabase = createClient();
      const rows = await getExerciseCatalog(supabase);
      if (!active) return;
      setCatalog(rows);
    }
    loadCatalog().catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...Array.from(new Set(catalog.map((c) => c.category)))];

  const addExercise = (ex: CatalogRow) => {
    setBuilderCanvas((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        name: ex.name,
        category: ex.category,
        sets: 4,
        repsLabel: '4 reps',
        rpe: 8.0,
      },
    ]);
  };

  const removeExercise = (idx: number) => {
    setBuilderCanvas((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveTemplate = async () => {
    if (builderCanvas.length === 0 || saving) return;
    setSaving(true);
    setSaveNotice(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setSaveNotice('Sign in required to save templates.');
        return;
      }
      await saveWorkoutTemplate(supabase, {
        userId: user.id,
        title: templateTitle.trim() || 'Club Rugby Template',
        microcycleDay,
        focusPillar: builderCanvas[0]?.category ?? 'Explosive Power',
        targetUnit,
        exercises: builderCanvas.map((ex) => ({
          exerciseId: ex.exerciseId,
          sets: ex.sets,
          repsLabel: ex.repsLabel,
          rpe: ex.rpe,
        })),
      });
      setSaveNotice('Saved template to Supabase workout_templates.');
    } catch (err: unknown) {
      setSaveNotice(err instanceof Error ? err.message : 'Failed to save template.');
    } finally {
      setSaving(false);
    }
  };

  const filteredExercises = catalog.filter(
    (ex) => selectedCategory === 'All' || ex.category === selectedCategory
  );

  return (
    <div className="builder-container">
      <div className="builder-header">
        <div>
          <span className="builder-screen-tag">
            [SCREEN W-05] RUGBY PLAN AUTHORING STUDIO
          </span>
          <h1 className="builder-title">Training Plan Studio</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {saveNotice ? (
            <span style={{ fontSize: '0.75rem', color: 'var(--status-cleared)', fontWeight: 600 }}>
              {saveNotice}
            </span>
          ) : null}
          <button
            type="button"
            disabled={saving || builderCanvas.length === 0}
            onClick={handleSaveTemplate}
            className="builder-save-btn"
          >
            {saving ? 'Saving...' : '💾 Save Rugby Template'}
          </button>
        </div>
      </div>

      <div className="builder-grid">
        <section className="builder-card">
          <div className="builder-card-header">
            <h2 className="builder-card-title">Exercise Catalog</h2>
            <span className="builder-card-meta">{catalog.length} Live Exercises</span>
          </div>

          <div className="builder-categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`builder-category-chip ${selectedCategory === cat ? 'builder-category-chip--active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="builder-exercise-list">
            {filteredExercises.map((ex) => (
              <div key={ex.id} className="builder-exercise-item">
                <div>
                  <div className="builder-exercise-name">{ex.name}</div>
                  <div className="builder-exercise-cat">
                    {ex.category} {ex.positional_bias ? `• ${ex.positional_bias}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addExercise(ex)}
                  className="builder-add-btn"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="builder-card">
          <div className="builder-card-header">
            <div style={{ flex: 1 }}>
              <input
                type="text"
                value={templateTitle}
                onChange={(e) => setTemplateTitle(e.target.value)}
                aria-label="Template Title"
                style={{
                  width: '100%',
                  backgroundColor: 'var(--bg-app)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-divider)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.35rem 0.6rem',
                  fontWeight: 700,
                }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                {(['MD-4', 'MD-3', 'MD-2', 'MD-1'] as const).map((md) => (
                  <button
                    key={md}
                    type="button"
                    onClick={() => setMicrocycleDay(md)}
                    className={`builder-category-chip ${microcycleDay === md ? 'builder-category-chip--active' : ''}`}
                  >
                    {md}
                  </button>
                ))}
                {(['forwards', 'backs', 'neutral'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setTargetUnit(unit)}
                    className={`builder-category-chip ${targetUnit === unit ? 'builder-category-chip--active' : ''}`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="builder-canvas-list">
            {builderCanvas.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                Select exercises from the Supabase catalog on the left to build a session template.
              </p>
            ) : (
              builderCanvas.map((ex, idx) => (
                <div key={`${ex.exerciseId}-${idx}`} className="builder-canvas-item">
                  <div className="builder-canvas-left">
                    <span className="builder-canvas-index">0{idx + 1}</span>
                    <div>
                      <div className="builder-canvas-name">{ex.name}</div>
                      <div className="builder-canvas-details">
                        {ex.sets} sets × {ex.repsLabel} @ RPE {ex.rpe}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExercise(idx)}
                    className="builder-remove-btn"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="builder-card">
          <div className="builder-auditor-title-row">
            <span>🤖</span>
            <h2 className="builder-card-title">Session Summary</h2>
          </div>

          <div className="builder-audit-list">
            <div className="builder-audit-card">
              <div className="builder-audit-heading" style={{ color: 'var(--status-cleared)' }}>
                Target Microcycle: {microcycleDay}
              </div>
              <p className="builder-audit-desc">
                {builderCanvas.length} exercises queued for unit: {targetUnit}.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
