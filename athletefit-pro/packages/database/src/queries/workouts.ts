import type { DbClient } from './squad';
import { resolveUserOrganizationId } from './squad';

export async function getExerciseCatalog(supabase: DbClient) {
  const { data, error } = await supabase
    .from('exercise_catalog')
    .select('*')
    .order('category', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getProgramAndSchedule(supabase: DbClient, userId: string) {
  const orgId = await resolveUserOrganizationId(supabase, userId);
  if (!orgId) {
    return { programs: [], templates: [], scheduledWorkouts: [] };
  }

  const { data: programs } = await supabase
    .from('training_programs')
    .select('*')
    .eq('organization_id', orgId)
    .order('created_at', { ascending: false });

  const programIds = (programs ?? []).map((p) => p.id);
  const { data: templates } =
    programIds.length > 0
      ? await supabase
          .from('workout_templates')
          .select('*, workout_template_exercises(*, exercise_catalog(*))')
          .in('program_id', programIds)
          .order('day_number', { ascending: true })
      : { data: [] };

  const templateIds = (templates ?? []).map((t) => t.id);
  const { data: scheduledWorkouts } =
    templateIds.length > 0
      ? await supabase
          .from('scheduled_workouts')
          .select('*, profiles(full_name)')
          .in('workout_template_id', templateIds)
          .order('scheduled_date', { ascending: false })
      : { data: [] };

  return {
    programs: programs ?? [],
    templates: templates ?? [],
    scheduledWorkouts: scheduledWorkouts ?? [],
  };
}

export async function saveWorkoutTemplate(
  supabase: DbClient,
  input: {
    userId: string;
    title: string;
    microcycleDay: string;
    focusPillar: string;
    targetUnit: 'forwards' | 'backs' | 'neutral';
    exercises: Array<{
      exerciseId: string;
      sets: number;
      repsLabel: string;
      rpe: number;
    }>;
  }
) {
  const orgId = await resolveUserOrganizationId(supabase, input.userId);
  if (!orgId) throw new Error('No active club organization found.');

  let { data: program } = await supabase
    .from('training_programs')
    .select('id')
    .eq('organization_id', orgId)
    .limit(1)
    .maybeSingle();

  if (!program) {
    const { data: insertedProg, error: progErr } = await supabase
      .from('training_programs')
      .insert({
        organization_id: orgId,
        created_by: input.userId,
        title: 'Club Performance Microcycle',
        sport_type: 'rugby_union',
        target_tier: 'representative',
      })
      .select('id')
      .single();
    if (progErr) throw progErr;
    program = insertedProg;
  }

  const { data: template, error: tmplErr } = await supabase
    .from('workout_templates')
    .insert({
      program_id: program.id,
      microcycle_day: input.microcycleDay,
      day_number: 1,
      title: input.title,
      focus_pillar: input.focusPillar,
      target_unit: input.targetUnit,
      estimated_duration_min: 55,
    })
    .select('*')
    .single();
  if (tmplErr) throw tmplErr;

  if (input.exercises.length > 0) {
    const rows = input.exercises.map((ex, index) => ({
      workout_template_id: template.id,
      exercise_id: ex.exerciseId,
      exercise_order: index + 1,
      target_sets: ex.sets,
      target_reps: ex.repsLabel,
      target_rpe: ex.rpe,
      rest_interval_seconds: 90,
    }));
    const { error: exErr } = await supabase
      .from('workout_template_exercises')
      .insert(rows);
    if (exErr) throw exErr;
  }

  return template;
}

export async function publishScheduleToUnit(
  supabase: DbClient,
  input: {
    userId: string;
    unitFilter: 'All' | 'Forwards' | 'Backs';
    workoutTemplateId: string;
    microcycleDay: string;
    scheduledDate: string;
  }
) {
  const orgId = await resolveUserOrganizationId(supabase, input.userId);
  if (!orgId) throw new Error('No club organization found.');

  const { data: members } = await supabase
    .from('organization_members')
    .select('user_id')
    .eq('organization_id', orgId)
    .eq('role', 'athlete')
    .eq('is_active', true);

  const athleteIds = (members ?? []).map((m) => m.user_id);
  if (athleteIds.length === 0) return 0;

  let targetIds = athleteIds;
  if (input.unitFilter !== 'All') {
    const targetGroup = input.unitFilter === 'Forwards' ? 'forwards' : 'backs';
    const { data: aps } = await supabase
      .from('athlete_profiles')
      .select('user_id')
      .in('user_id', athleteIds)
      .eq('position_group', targetGroup);
    targetIds = (aps ?? []).map((a) => a.user_id);
  }

  if (targetIds.length === 0) return 0;

  const { data: squads } = await supabase
    .from('squads')
    .select('id')
    .eq('organization_id', orgId)
    .limit(1)
    .maybeSingle();

  const rows = targetIds.map((athleteId) => ({
    squad_id: squads?.id ?? null,
    athlete_id: athleteId,
    workout_template_id: input.workoutTemplateId,
    scheduled_date: input.scheduledDate,
    microcycle_day: input.microcycleDay,
    status: 'scheduled' as const,
  }));

  const { error } = await supabase.from('scheduled_workouts').insert(rows);
  if (error) throw error;
  return rows.length;
}

export async function getAthleteWorkoutSessionData(supabase: DbClient, athleteId: string) {
  const { data: scheduled } = await supabase
    .from('scheduled_workouts')
    .select(
      '*, workout_templates(*, workout_template_exercises(*, exercise_catalog(*)))'
    )
    .eq('athlete_id', athleteId)
    .order('scheduled_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  let exercises = scheduled?.workout_templates?.workout_template_exercises ?? [];
  let title = scheduled?.workout_templates?.title ?? null;
  let microcycleDay = scheduled?.microcycle_day ?? null;

  if (exercises.length === 0) {
    const { data: membership } = await supabase
      .from('organization_members')
      .select('organization_id')
      .eq('user_id', athleteId)
      .limit(1)
      .maybeSingle();
    if (membership) {
      const { data: prog } = await supabase
        .from('training_programs')
        .select(
          'id, workout_templates(*, workout_template_exercises(*, exercise_catalog(*)))'
        )
        .eq('organization_id', membership.organization_id)
        .limit(1)
        .maybeSingle();
      const firstTmpl = (prog?.workout_templates ?? []).find(
        (t) => (t.workout_template_exercises ?? []).length > 0
      );
      if (firstTmpl) {
        exercises = firstTmpl.workout_template_exercises ?? [];
        title = firstTmpl.title;
        microcycleDay = firstTmpl.microcycle_day;
      }
    }
  }

  return {
    scheduledWorkoutId: scheduled?.id ?? null,
    title,
    microcycleDay,
    exercises,
  };
}

export async function saveCompletedWorkoutExecution(
  supabase: DbClient,
  input: {
    athleteId: string;
    scheduledWorkoutId?: string | null;
    durationSeconds: number;
    totalTonnageKg: number;
    avgHeartRate: number;
    peakHeartRate: number;
    zone5DurationSeconds: number;
    highSpeedRunningMeters: number;
    athleteFeedback: string;
    sets: Array<{
      exerciseId: string;
      setNumber: number;
      weightKg: number;
      repsCompleted: number;
      rpeRating: number;
    }>;
  }
) {
  const completedAt = new Date();
  const startedAt = new Date(completedAt.getTime() - input.durationSeconds * 1000);

  const { data: logRow, error } = await supabase
    .from('workout_execution_logs')
    .insert({
      scheduled_workout_id: input.scheduledWorkoutId ?? null,
      athlete_id: input.athleteId,
      started_at: startedAt.toISOString(),
      completed_at: completedAt.toISOString(),
      duration_seconds: input.durationSeconds,
      total_tonnage_kg: input.totalTonnageKg,
      avg_heart_rate: input.avgHeartRate,
      peak_heart_rate: input.peakHeartRate,
      zone5_duration_seconds: input.zone5DurationSeconds,
      high_speed_running_meters: input.highSpeedRunningMeters,
      athlete_feedback: input.athleteFeedback,
      sync_status: 'synced',
    })
    .select('*')
    .single();
  if (error) throw error;

  if (input.sets.length > 0) {
    const setRows = input.sets.map((s) => ({
      execution_log_id: logRow.id,
      exercise_id: s.exerciseId,
      set_number: s.setNumber,
      weight_kg: s.weightKg,
      reps_completed: s.repsCompleted,
      rpe_rating: s.rpeRating,
      is_completed: true,
    }));
    const { error: setErr } = await supabase.from('workout_set_logs').insert(setRows);
    if (setErr) throw setErr;
  }

  if (input.scheduledWorkoutId) {
    await supabase
      .from('scheduled_workouts')
      .update({ status: 'completed' })
      .eq('id', input.scheduledWorkoutId);
  }

  return logRow;
}

export async function updateExecutionFeedback(
  supabase: DbClient,
  executionId: string,
  feedback: string
) {
  const { error } = await supabase
    .from('workout_execution_logs')
    .update({ athlete_feedback: feedback })
    .eq('id', executionId);
  if (error) throw error;
}
