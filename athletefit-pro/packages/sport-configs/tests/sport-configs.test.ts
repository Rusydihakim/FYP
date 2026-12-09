import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXERCISE_CATALOG,
  getAllSportConfigs,
  getBenchmarkStandard,
  getExerciseById,
  getExercisesForSport,
  getMicrocycleDay,
  getSportConfig,
} from '../src/index';

test('sport-configs provides all 5 sport configurations', () => {
  const all = getAllSportConfigs();
  assert.equal(all.length, 5);
  const codes = all.map((c) => c.code);
  assert.ok(codes.includes('rugby_union'));
  assert.ok(codes.includes('football'));
  assert.ok(codes.includes('basketball'));
});

test('exercise catalog contains 32 exercises with valid defaults', () => {
  assert.equal(EXERCISE_CATALOG.length, 32);
  for (const ex of EXERCISE_CATALOG) {
    assert.ok(ex.id.length > 0);
    assert.ok(ex.name.length > 0);
    assert.ok(ex.targetSetsDefault >= 1);
    assert.ok(ex.sportsApplicable.length >= 1);
  }
});

test('getExercisesForSport filters by sport and positional unit', () => {
  const forwardsRugby = getExercisesForSport('rugby_union', 'forwards');
  assert.ok(forwardsRugby.some((e) => e.name === 'Heavy Prowler Sled Drive'));
  assert.ok(!forwardsRugby.some((e) => e.name === 'Lane Agility Drill'));

  const basketball = getExercisesForSport('basketball', 'neutral');
  assert.ok(basketball.some((e) => e.name === 'Lane Agility Drill'));
  assert.ok(!basketball.some((e) => e.name === 'Heavy Prowler Sled Drive'));
});

test('microcycle and benchmark helpers resolve rugby standards', () => {
  const rugby = getSportConfig('rugby_union');
  assert.equal(rugby.positions.length, 15);

  const mdMinus1 = getMicrocycleDay('rugby_union', 'MD-1');
  assert.ok(mdMinus1);
  assert.equal(mdMinus1.volumePct, 35);

  const bronco = getBenchmarkStandard('rugby_union', 'Bronco Shuttle Test (1.2km)');
  assert.ok(bronco);
  assert.equal(bronco.lowerIsBetter, true);
  assert.equal(bronco.tiers.elite, 275);
});

test('getExerciseById locates Trap Bar Deadlift Jump', () => {
  const ex = getExerciseById('e0000000-0000-0000-0000-000000000004');
  assert.ok(ex);
  assert.equal(ex.name, 'Trap Bar Deadlift Jump');
  assert.equal(getExerciseById('non-existent-id'), undefined);
});

test('exercise catalog IDs are unique across all 32 exercises', () => {
  const ids = EXERCISE_CATALOG.map((e) => e.id);
  assert.equal(new Set(ids).size, EXERCISE_CATALOG.length);
});

test('getMicrocycleDay and getBenchmarkStandard handle case-insensitivity and unknown inputs', () => {
  const md = getMicrocycleDay('rugby_union', 'md-1');
  assert.ok(md);
  assert.equal(md.code, 'MD-1');
  assert.equal(getMicrocycleDay('rugby_union', 'MD-99'), undefined);

  const bronco = getBenchmarkStandard('rugby_union', 'bronco shuttle test (1.2km)');
  assert.ok(bronco);
  assert.equal(getBenchmarkStandard('rugby_union', 'Nonexistent Test'), undefined);
});

test('all 5 sport configs have valid positions, microcycle schedules, and benchmarks', () => {
  for (const cfg of getAllSportConfigs()) {
    assert.ok(cfg.code.length > 0);
    assert.ok(cfg.positions.length >= 1);
    assert.ok(cfg.microcycleSchedule.length >= 1);
    assert.ok(cfg.benchmarkStandards.length >= 1);
    assert.ok(getExercisesForSport(cfg.code).length >= 1);
  }
});
