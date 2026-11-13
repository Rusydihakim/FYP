import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text } from 'react-native';
import { upsertAthleteOnboarding } from '@athletefit/database';
import { supabase } from '../lib/supabase';
import { useTheme } from '../theme/ThemeContext';
import {
  CompletedSessionMetrics,
  EMPTY_SESSION_SUMMARY,
  INITIAL_ONBOARDING_FORM,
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

const COACH_ROLES = new Set([
  'head_coach',
  'sc_coach',
  'physio',
  'sport_scientist',
]);

export function RootNavigator() {
  const { colors, setMode } = useTheme();
  const [screen, setScreen] = useState<RootScreenName>('Welcome');
  const [userId, setUserId] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);
  const [savingOnboarding, setSavingOnboarding] = useState(false);
  const [onboarding, setOnboarding] = useState<OnboardingState>(INITIAL_ONBOARDING_FORM);
  const [sessionSummary, setSessionSummary] =
    useState<CompletedSessionMetrics>(EMPTY_SESSION_SUMMARY);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!active) return;

        if (!session?.user) {
          setScreen('Welcome');
          return;
        }

        const uid = session.user.id;
        setUserId(uid);

        const [{ data: prof }, { data: ap }] = await Promise.all([
          supabase
            .from('profiles')
            .select('role, preferred_theme')
            .eq('id', uid)
            .maybeSingle(),
          supabase
            .from('athlete_profiles')
            .select('user_id')
            .eq('user_id', uid)
            .maybeSingle(),
        ]);

        if (!active) return;
        if (prof?.preferred_theme === 'dark' || prof?.preferred_theme === 'light') {
          setMode(prof.preferred_theme);
        }

        if (prof?.role && COACH_ROLES.has(prof.role)) {
          setScreen('CoachMain');
        } else if (ap) {
          setScreen('AthleteMain');
        } else {
          setScreen('Onboarding1');
        }
      } finally {
        if (active) setBooting(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [setMode]);

  const patchOnboarding = (patch: Partial<OnboardingState>) => {
    setOnboarding((prev) => ({ ...prev, ...patch }));
  };

  const handleLogOut = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setOnboarding(INITIAL_ONBOARDING_FORM);
    setSessionSummary(EMPTY_SESSION_SUMMARY);
    setScreen('UnifiedAuth');
  };

  const handleCompleteOnboarding = async () => {
    if (!userId) {
      setScreen('UnifiedAuth');
      return;
    }
    setSavingOnboarding(true);
    try {
      const sex: 'male' | 'female' | 'other' =
        onboarding.sex === 'Female'
          ? 'female'
          : onboarding.sex === 'Other'
            ? 'other'
            : 'male';

      const sportId: 'rugby_union' | 'football' | 'basketball' =
        onboarding.sport === 'Football'
          ? 'football'
          : onboarding.sport === 'Basketball'
            ? 'basketball'
            : 'rugby_union';

      const positionGroup: 'forwards' | 'backs' =
        onboarding.positionUnit === 'Forwards Pack' ? 'forwards' : 'backs';

      const playingTier: 'amateur_club' | 'semi_pro' | 'representative' =
        onboarding.experienceTier === 'Club Amateur'
          ? 'amateur_club'
          : onboarding.experienceTier === 'Semi-Pro / Representative'
            ? 'representative'
            : 'semi_pro';

      await upsertAthleteOnboarding(supabase, {
        userId,
        sex,
        age: onboarding.age,
        heightCm: onboarding.heightCm,
        weightKg: onboarding.weightKg,
        sportId,
        positionGroup,
        primaryPosition: onboarding.subPosition,
        playingTier,
        equipmentAccess: onboarding.equipment,
        matchDayDefault: onboarding.matchDay,
        weeklyFrequency: onboarding.weeklyFrequency,
        inviteCode: onboarding.independentMode ? undefined : onboarding.coachCode,
      });

      setScreen('AthleteMain');
    } finally {
      setSavingOnboarding(false);
    }
  };

  if (booting) {
    return (
      <SafeAreaView style={[styles.bootScreen, { backgroundColor: colors.bgApp }]}>
        <ActivityIndicator size="large" color={colors.accentPrimary} />
        <Text style={[styles.bootText, { color: colors.textMuted }]}>
          Connecting to AthleteFit Pro...
        </Text>
      </SafeAreaView>
    );
  }

  switch (screen) {
    case 'Welcome':
      return (
        <WelcomeScreen
          onGetStarted={() => setScreen(userId ? 'Onboarding1' : 'UnifiedAuth')}
          onLogIn={() => setScreen('UnifiedAuth')}
        />
      );

    case 'UnifiedAuth':
      return (
        <UnifiedAuthScreen
          onBack={() => setScreen('Welcome')}
          onAthleteSuccess={(uid, isNewRegistration) => {
            setUserId(uid);
            setScreen(isNewRegistration ? 'Onboarding1' : 'AthleteMain');
          }}
          onCoachSuccess={(uid) => {
            setUserId(uid);
            setScreen('CoachMain');
          }}
        />
      );

    case 'Onboarding1':
      return (
        <OnboardingStep1Screen
          state={onboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen(userId ? 'AthleteMain' : 'Welcome')}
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
          userId={userId}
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
          saving={savingOnboarding}
          onChange={patchOnboarding}
          onBack={() => setScreen('Onboarding4')}
          onGeneratePlan={handleCompleteOnboarding}
        />
      );

    case 'ActiveWorkout':
      if (!userId) {
        return (
          <UnifiedAuthScreen
            onBack={() => setScreen('Welcome')}
            onAthleteSuccess={(uid, isNewRegistration) => {
              setUserId(uid);
              setScreen(isNewRegistration ? 'Onboarding1' : 'AthleteMain');
            }}
            onCoachSuccess={(uid) => {
              setUserId(uid);
              setScreen('CoachMain');
            }}
          />
        );
      }
      return (
        <ActiveWorkoutScreen
          userId={userId}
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
      if (!userId) {
        return (
          <UnifiedAuthScreen
            onBack={() => setScreen('Welcome')}
            onAthleteSuccess={(uid, isNewRegistration) => {
              setUserId(uid);
              setScreen(isNewRegistration ? 'Onboarding1' : 'AthleteMain');
            }}
            onCoachSuccess={(uid) => {
              setUserId(uid);
              setScreen('CoachMain');
            }}
          />
        );
      }
      return <CoachMobileTabs userId={userId} onLogOut={handleLogOut} />;

    case 'AthleteMain':
    default:
      if (!userId) {
        return (
          <WelcomeScreen
            onGetStarted={() => setScreen('UnifiedAuth')}
            onLogIn={() => setScreen('UnifiedAuth')}
          />
        );
      }
      return (
        <AthleteTabs
          userId={userId}
          onLaunchWorkout={() => setScreen('ActiveWorkout')}
          onLogOut={handleLogOut}
          onReplayOnboarding={() => setScreen('Onboarding1')}
        />
      );
  }
}

const styles = StyleSheet.create({
  bootScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  bootText: {
    fontSize: 14,
  },
});
