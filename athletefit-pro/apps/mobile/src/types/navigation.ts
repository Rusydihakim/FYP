export type RootScreenName =
  | 'Welcome'
  | 'UnifiedAuth'
  | 'Onboarding1'
  | 'Onboarding2'
  | 'Onboarding3'
  | 'Onboarding4'
  | 'Onboarding5'
  | 'AthleteMain'
  | 'ActiveWorkout'
  | 'WorkoutSummary'
  | 'CoachMain';

export type AthleteTabName = 'Dashboard' | 'Workout' | 'Analytics' | 'Messages' | 'Profile';

export interface OnboardingState {
  sex: 'Male' | 'Female' | 'Other';
  age: number;
  unitSystem: 'Metric' | 'Imperial';
  heightCm: number;
  weightKg: number;
  sport: 'Rugby' | 'Football' | 'Basketball';
  positionUnit: 'Forwards Pack' | 'Backline';
  subPosition: string;
  focusGoal: string;
  experienceTier: 'Club Amateur' | 'University / Collegiate' | 'Semi-Pro / Representative';
  equipment: string[];
  matchDay: string;
  weeklyFrequency: number;
  sessionDuration: string;
  connectedWearables: string[];
  coachCode: string;
  independentMode: boolean;
}

export interface CompletedSessionMetrics {
  durationLabel: string;
  tonnageKg: number;
  tonnageDeltaKg: number;
  sprintAvgSec: number;
  highSpeedMeters: number;
  peakHr: number;
  zone5Label: string;
  collisionReadinessDelta: string;
  rpe: number;
  coachNotes: string;
}

export const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  sex: 'Male',
  age: 22,
  unitSystem: 'Metric',
  heightCm: 182,
  weightKg: 78.5,
  sport: 'Rugby',
  positionUnit: 'Backline',
  subPosition: 'Halves',
  focusGoal: 'Breakaway Acceleration & Top Speed',
  experienceTier: 'University / Collegiate',
  equipment: [
    'Barbell & Bumper Plates',
    'Dumbbells & Kettlebells',
    'Pull-up Bar & Dip Station',
    'Heavy Sled / Prowler',
    'Resistance & Floss Bands',
  ],
  matchDay: 'Sat',
  weeklyFrequency: 4,
  sessionDuration: '45 min',
  connectedWearables: ['Apple Health', 'WHOOP API'],
  coachCode: 'ATH892',
  independentMode: false,
};

export const DEFAULT_SESSION_SUMMARY: CompletedSessionMetrics = {
  durationLabel: '48m Recorded',
  tonnageKg: 7420,
  tonnageDeltaKg: 350,
  sprintAvgSec: 4.82,
  highSpeedMeters: 680,
  peakHr: 184,
  zone5Label: '8:14 min',
  collisionReadinessDelta: '+4%',
  rpe: 8,
  coachNotes: '',
};
