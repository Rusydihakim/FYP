import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../theme/ThemeContext';
import { AthleteTabName } from '../types/navigation';
import { DashboardScreen } from '../screens/athlete/DashboardScreen';
import { AnalyticsScreen } from '../screens/athlete/AnalyticsScreen';
import { MessagesScreen } from '../screens/athlete/MessagesScreen';
import { ProfileScreen } from '../screens/athlete/ProfileScreen';

interface AthleteTabsProps {
  userId: string;
  onLaunchWorkout: () => void;
  onLogOut: () => void;
  onReplayOnboarding: () => void;
}

const TAB_ITEMS: Array<{ key: AthleteTabName; label: string; icon: string }> = [
  { key: 'Dashboard', label: 'Today', icon: '⚡' },
  { key: 'Workout', label: 'Train', icon: '🏋️' },
  { key: 'Analytics', label: 'Telemetry', icon: '📈' },
  { key: 'Messages', label: 'Coach', icon: '💬' },
  { key: 'Profile', label: 'Profile', icon: '👤' },
];

export function AthleteTabs({
  userId,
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
            userId={userId}
            onStartWorkout={onLaunchWorkout}
            onOpenAnalytics={() => setActiveTab('Analytics')}
            onOpenMessages={() => setActiveTab('Messages')}
            onOpenProfile={() => setActiveTab('Profile')}
          />
        ) : null}

        {activeTab === 'Analytics' ? <AnalyticsScreen userId={userId} /> : null}
        {activeTab === 'Messages' ? <MessagesScreen userId={userId} /> : null}
        {activeTab === 'Profile' ? (
          <ProfileScreen
            userId={userId}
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
  safe: { flex: 1 },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: spacing.sm,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 38,
    height: 30,
    borderRadius: 12,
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
