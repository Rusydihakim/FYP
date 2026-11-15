export type SportCode =
  | 'rugby_union'
  | 'rugby_league'
  | 'football'
  | 'basketball'
  | 'general_fitness';

export type PositionalUnit = 'forwards' | 'backs' | 'neutral';

export type TrainingLevel =
  | 'novice'
  | 'intermediate'
  | 'amateur_club'
  | 'semi_pro'
  | 'representative';

export interface PositionDefinition {
  id: string;
  name: string;
  abbreviation: string;
  unit: PositionalUnit;
  jerseyNumberDefault?: number;
  keyDemands: string[];
}

export interface MicrocycleDayDefinition {
  code: string; // e.g. 'MD-4', 'MD-3', 'MD-2', 'MD-1', 'MD', 'MD+1', 'MD+2'
  name: string;
  focusPillar: string;
  volumePct: number; // e.g. 100 for heavy, 75 for taper, 35 for flush
  targetRpeRange: [number, number];
  description: string;
}

export interface BenchmarkStandard {
  testType: string;
  displayName: string;
  unit: string;
  lowerIsBetter: boolean;
  description: string;
  tiers: {
    elite: number;
    competitive: number;
    developing: number;
  };
  unitSpecificTiers?: {
    forwards?: { elite: number; competitive: number; developing: number };
    backs?: { elite: number; competitive: number; developing: number };
  };
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  category:
    | 'Strength & Power'
    | 'Scrum & Maul Engine'
    | 'Contact Durability'
    | 'Speed & Acceleration'
    | 'Agility & Change of Direction'
    | 'Aerobic Conditioning'
    | 'Anaerobic Endurance'
    | 'Injury Prehab'
    | 'Recovery & Flush';
  sportsApplicable: SportCode[];
  positionalBias: PositionalUnit;
  equipmentRequired: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  isContactHeavy: boolean;
  coachingCues: string[];
  targetSetsDefault: number;
  targetRepsDefault: string;
  targetRpeDefault: number;
  restSecondsDefault: number;
  mediaUrl?: string;
  thumbnailUrl?: string;
}

export interface SportConfiguration {
  code: SportCode;
  name: string;
  displayName: string;
  description: string;
  positions: PositionDefinition[];
  microcycleSchedule: MicrocycleDayDefinition[];
  benchmarkStandards: BenchmarkStandard[];
  primaryPillars: string[];
}
