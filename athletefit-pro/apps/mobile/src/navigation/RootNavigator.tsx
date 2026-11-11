import React, { useState } from 'react';
import {
  CompletedSessionMetrics,
  DEFAULT_ONBOARDING_STATE,
  DEFAULT_SESSION_SUMMARY,
  OnboardingState,
  RootScreenName,
} from '../types/navigation';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { UnifiedAuthScreen } from '../screens/auth/UnifiedAuthScreen';
import { OnboardingStep1Screen } from '../screens/onboarding/OnboardingStep1Screen';
import { OnboardingStep2Screen } from '../screens/onboarding/OnboardingStep2Screen';
import { OnboardingStep3Screen } from '../screens/onboarding/OnboardingStep3Screen';
import { OnboardingStep4Screen } from '../screens/onboarding/OnboardingStep4Screen';
import { OnboardingStep5Screen } from '../screens/onboarding/OnboardingStep5Screen';
import { ActiveWorkoutScreen } from '../screens/athlete/ActiveWorkoutScreen';
import { WorkoutSummaryScreen } from '../screens/athlete/WorkoutSummaryScreen';
import { AthleteTabs } from './AthleteTabs';
import { CoachMobileTabs } from './CoachMobileTabs';

export function RootNavigator() {
  const [screen, setScreen] = useState<RootScreenName>('Welcome');
  const [onboarding, setOnboarding] = useState<OnboardingState>(DEFAULT_ONBOARDING_STATE);
  const [sessionSummary, setSessionSummary] =
    useState<CompletedSessionMetrics>(DEFAULT_SESSION_SUMMARY);

  const patchOnboarding = (patch: Partial<OnboardingState>) => {
    setOnboarding((prev) => ({ ...prev, ...patch }));
  };

  switch (screen) {
    case 'Welcome':
      return (
        <WelcomeScreen
          onGetStarted={() => setScreen('Onboarding1')}
          onLogIn={() => setScreen('UnifiedAuth')}
        />
      );

    case 'UnifiedAuth':
      return (
        <UnifiedAuthScreen
          onBack={() => setScreen('Welcome')}
          onAthleteSuccess={(isNewRegistration) =>
            setScreen(isNewRegistration ? 'Onboarding1' : 'AthleteMain')
          }
          onCoachSuccess={() => setScreen('CoachMain')}
        />
      );

    case 'Onboarding1':
      return (
        <OnboardingStep1Screen
          state={onboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen('Welcome')}
          onNext={() => setScreen('Onboarding2')}
        />
      );

    case 'Onboarding2':
      return (
        <OnboardingStep2Screen
          state={onboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen('Onboarding1')}
          onNext={() => setScreen('Onboarding3')}
        />
      );

    case 'Onboarding3':
      return (
        <OnboardingStep3Screen
          state={onboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen('Onboarding2')}
          onNext={() => setScreen('Onboarding4')}
        />
      );

    case 'Onboarding4':
      return (
        <OnboardingStep4Screen
          state={onboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen('Onboarding3')}
          onNext={() => setScreen('Onboarding5')}
        />
      );

    case 'Onboarding5':
      return (
        <OnboardingStep5Screen
          state={onboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen('Onboarding4')}
          onGeneratePlan={() => setScreen('AthleteMain')}
        />
      );

    case 'ActiveWorkout':
      return (
        <ActiveWorkoutScreen
          onBack={() => setScreen('AthleteMain')}
          onFinishSession={(summary) => {
            setSessionSummary(summary);
            setScreen('WorkoutSummary');
          }}
        />
      );

    case 'WorkoutSummary':
      return (
        <WorkoutSummaryScreen
          metrics={sessionSummary}
          onSaveAndReturn={(updatedRpe, notes) => {
            setSessionSummary((prev) => ({
              ...prev,
              rpe: updatedRpe,
              coachNotes: notes,
            }));
            setScreen('AthleteMain');
          }}
        />
      );

    case 'CoachMain':
      return <CoachMobileTabs onLogOut={() => setScreen('UnifiedAuth')} />;

    case 'AthleteMain':
    default:
      return (
        <AthleteTabs
          onboardingState={onboarding}
          onLaunchWorkout={() => setScreen('ActiveWorkout')}
          onLogOut={() => setScreen('Welcome')}
          onReplayOnboarding={() => setScreen('Onboarding1')}
        />
      );
  }
}
