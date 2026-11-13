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
  executionLogId: string | null;
  durationLabel: string;
  tonnageKg: number;
  tonnageDeltaKg: number;
  sprintAvgSec: number | null;
  highSpeedMeters: number;
  peakHr: number;
  zone5Label: string;
  collisionReadinessDelta: string;
  rpe: number;
  coachNotes: string;
}

export const INITIAL_ONBOARDING_FORM: OnboardingState = {
  sex: 'Male',
  age: 24,
  unitSystem: 'Metric',
  heightCm: 180,
  weightKg: 85.0,
  sport: 'Rugby',
  positionUnit: 'Backline',
  subPosition: 'Halves',
  focusGoal: 'Breakaway Acceleration & Top Speed',
  experienceTier: 'University / Collegiate',
  equipment: ['Barbell & Bumper Plates'],
  matchDay: 'Sat',
  weeklyFrequency: 4,
  sessionDuration: '45 min',
  connectedWearables: [],
  coachCode: '',
  independentMode: false,
};

export const EMPTY_SESSION_SUMMARY: CompletedSessionMetrics = {
  executionLogId: null,
  durationLabel: '0m Recorded',
  tonnageKg: 0,
  tonnageDeltaKg: 0,
  sprintAvgSec: null,
  highSpeedMeters: 0,
  peakHr: 0,
  zone5Label: '0:00 min',
  collisionReadinessDelta: 'Cleared',
  rpe: 7,
  coachNotes: '',
};
