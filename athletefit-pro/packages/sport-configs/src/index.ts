import { BASKETBALL_CONFIG } from './basketball.config';
import { EXERCISE_CATALOG } from './exercises.catalog';
import { FOOTBALL_CONFIG } from './football.config';
import { RUGBY_UNION_CONFIG } from './rugby.config';
import {
  BenchmarkStandard,
  ExerciseDefinition,
  MicrocycleDayDefinition,
  PositionalUnit,
  SportCode,
  SportConfiguration,
} from './types';

export * from './types';
export * from './exercises.catalog';
export * from './rugby.config';
export * from './football.config';
export * from './basketball.config';

const SPORT_CONFIGS_MAP: Record<SportCode, SportConfiguration> = {
  rugby_union: RUGBY_UNION_CONFIG,
  rugby_league: {
    ...RUGBY_UNION_CONFIG,
    code: 'rugby_league',
    name: 'Rugby League',
    displayName: 'Rugby League (13s)',
  },
  football: FOOTBALL_CONFIG,
  basketball: BASKETBALL_CONFIG,
  general_fitness: {
    code: 'general_fitness',
    name: 'General Athletic Fitness',
    displayName: 'Athletic Conditioning & Hypertrophy',
    description: 'All-around athletic conditioning, strength development, and cardio fitness.',
    primaryPillars: ['Strength & Power', 'Aerobic Base', 'Agility & Speed', 'Durability'],
    positions: [
      {
        id: 'athlete',
        name: 'All-Around Athlete',
        abbreviation: 'ATH',
        unit: 'neutral',
        keyDemands: ['Compound multi-joint strength', 'Metabolic conditioning', 'Joint mobility', 'Core stability'],
      },
    ],
    microcycleSchedule: RUGBY_UNION_CONFIG.microcycleSchedule,
    benchmarkStandards: RUGBY_UNION_CONFIG.benchmarkStandards,
  },
};

export function getSportConfig(sport: SportCode): SportConfiguration {
  return SPORT_CONFIGS_MAP[sport] ?? SPORT_CONFIGS_MAP.rugby_union;
}

export function getAllSportConfigs(): SportConfiguration[] {
  return Object.values(SPORT_CONFIGS_MAP);
}

export function getExercisesForSport(
  sport: SportCode,
  unit?: PositionalUnit
): ExerciseDefinition[] {
  return EXERCISE_CATALOG.filter((ex) => {
    const matchesSport = ex.sportsApplicable.includes(sport);
    if (!matchesSport) return false;
    if (!unit || unit === 'neutral') return true;
    return ex.positionalBias === 'neutral' || ex.positionalBias === unit;
  });
}

export function getExerciseById(id: string): ExerciseDefinition | undefined {
  return EXERCISE_CATALOG.find((ex) => ex.id === id);
}

export function getExercisesByCategory(category: string): ExerciseDefinition[] {
  if (category === 'All') return EXERCISE_CATALOG;
  return EXERCISE_CATALOG.filter((ex) => ex.category === category);
}

export function getMicrocycleDay(
  sport: SportCode,
  code: string
): MicrocycleDayDefinition | undefined {
  const config = getSportConfig(sport);
  return config.microcycleSchedule.find((day) => day.code.toLowerCase() === code.toLowerCase());
}

export function getBenchmarkStandard(
  sport: SportCode,
  testType: string
): BenchmarkStandard | undefined {
  const config = getSportConfig(sport);
  return config.benchmarkStandards.find(
    (b) => b.testType.toLowerCase() === testType.toLowerCase()
  );
}
