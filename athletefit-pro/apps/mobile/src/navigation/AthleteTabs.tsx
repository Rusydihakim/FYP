import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../theme/ThemeContext';
import { AthleteTabName, OnboardingState } from '../types/navigation';
import { DashboardScreen } from '../screens/athlete/DashboardScreen';
import { AnalyticsScreen } from '../screens/athlete/AnalyticsScreen';
import { MessagesScreen } from '../screens/athlete/MessagesScreen';
import { ProfileScreen } from '../screens/athlete/ProfileScreen';

interface AthleteTabsProps {
  onboardingState: OnboardingState;
  onLaunchWorkout: () => void;
  onLogOut: () => void;
  onReplayOnboarding: () => void;
}

const TAB_ITEMS: Array<{ key: AthleteTabName; label: string; icon: string }> = [
  { key: 'Dashboard', label: 'Today', icon: '⚡' },
  { key: 'Workout', label: 'Train', icon: '🏉' },
  { key: 'Analytics', label: 'Telemetry', icon: '📈' },
  { key: 'Messages', label: 'Coach', icon: '💬' },
  { key: 'Profile', label: 'Profile', icon: '👤' },
];

export function AthleteTabs({
  onboardingState,
  onLaunchWorkout,
  onLogOut,
  onReplayOnboarding,
}: AthleteTabsProps) {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<AthleteTabName>('Dashboard');

  const handleTabPress = (tab: AthleteTabName) => {
    if (tab === 'Workout') {
      onLaunchWorkout();
      return;
    }
    setActiveTab(tab);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <View style={styles.content}>
        {activeTab === 'Dashboard' ? (
          <DashboardScreen
            onStartWorkout={onLaunchWorkout}
            onOpenAnalytics={() => setActiveTab('Analytics')}
            onOpenMessages={() => setActiveTab('Messages')}
            onOpenProfile={() => setActiveTab('Profile')}
          />
        ) : null}

        {activeTab === 'Analytics' ? <AnalyticsScreen /> : null}
        {activeTab === 'Messages' ? <MessagesScreen /> : null}
        {activeTab === 'Profile' ? (
          <ProfileScreen
            onboardingState={onboardingState}
            onLogOut={onLogOut}
            onReplayOnboarding={onReplayOnboarding}
          />
        ) : null}
      </View>

      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.bgSurface,
            borderTopColor: colors.borderSubtle,
          },
        ]}
      >
        {TAB_ITEMS.map((item) => {
          const isActive = activeTab === item.key;
          const isTrainCta = item.key === 'Workout';
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.8}
              onPress={() => handleTabPress(item.key)}
              style={styles.tabBtn}
            >
              <View
                style={[
                  styles.iconWrap,
                  isTrainCta && { backgroundColor: colors.accentPrimary },
                  isActive &&
                    !isTrainCta && { backgroundColor: colors.accentPrimarySoft },
                ]}
              >
                <Text style={styles.tabIcon}>{item.icon}</Text>
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isTrainCta
                      ? colors.accentPrimary
                      : isActive
                        ? colors.accentPrimary
                        : colors.textMuted,
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 36,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 16,
  },
  tabLabel: {
    ...typography.micro,
    fontSize: 10,
  },
});
