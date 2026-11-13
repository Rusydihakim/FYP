import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { supabase } from '../../lib/supabase';
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../../components/AppPrimitives';

interface UnifiedAuthScreenProps {
  onBack: () => void;
  onAthleteSuccess: (userId: string, isNewRegistration: boolean) => void;
  onCoachSuccess: (userId: string) => void;
}

export function UnifiedAuthScreen({
  onBack,
  onAthleteSuccess,
  onCoachSuccess,
}: UnifiedAuthScreenProps) {
  const { colors } = useTheme();
  const [role, setRole] = useState<'athlete' | 'coach'>('athlete');
  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [clubCode, setClubCode] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpRemaining, setOtpRemaining] = useState(30);
  const [matchDayMode, setMatchDayMode] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (role !== 'coach') return;
    const timer = setInterval(() => {
      setOtpRemaining((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [role]);

  const handleAuthenticate = async () => {
    setErrorMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      if (role === 'athlete' && authTab === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { full_name: fullName.trim() || trimmedEmail.split('@')[0], role: 'athlete' },
          },
        });
        if (error || !data.user) {
          setErrorMessage(error?.message ?? 'Unable to create athlete account.');
          return;
        }
        await supabase.from('profiles').upsert({
          id: data.user.id,
          email: trimmedEmail,
          full_name: fullName.trim() || trimmedEmail.split('@')[0],
          role: 'athlete',
          preferred_theme: 'dark',
        });
        onAthleteSuccess(data.user.id, true);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (error || !data.user) {
        setErrorMessage(error?.message ?? 'Invalid login credentials.');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      const resolvedRole = profile?.role ?? role;
      const isCoachRole = ['coach', 'head_coach', 'physio', 'admin'].includes(resolvedRole);

      if (isCoachRole) {
        onCoachSuccess(data.user.id);
      } else {
        onAthleteSuccess(data.user.id, false);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bgApp }]}>
      <StackHeader
        title="Sign In"
        subtitle="Unified Athlete & Coach Gateway"
        onBack={onBack}
        rightSlot={<BadgePill label={role === 'athlete' ? 'Athlete' : 'Coach'} tone="lime" />}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.roleSwitcher,
            { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
          ]}
        >
          <TouchableOpacity
            onPress={() => {
              setRole('athlete');
              setErrorMessage(null);
            }}
            style={[
              styles.roleBtn,
              role === 'athlete' && { backgroundColor: colors.accentPrimary },
            ]}
          >
            <Text
              style={[
                styles.roleBtnText,
                { color: role === 'athlete' ? colors.textOnAccent : colors.textMuted },
              ]}
            >
              🏃 Athlete
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setRole('coach');
              setErrorMessage(null);
            }}
            style={[
              styles.roleBtn,
              role === 'coach' && { backgroundColor: colors.accentPrimary },
            ]}
          >
            <Text
              style={[
                styles.roleBtnText,
                { color: role === 'coach' ? colors.textOnAccent : colors.textMuted },
              ]}
            >
              📋 Pitch-Side Coach
            </Text>
          </TouchableOpacity>
        </View>

        {errorMessage ? (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: colors.dangerBg, borderColor: colors.statusDanger },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.statusDanger }]}>
              {errorMessage}
            </Text>
          </View>
        ) : null}

        {role === 'athlete' ? (
          <View style={styles.formStack}>
            <View style={[styles.subTabs, { borderBottomColor: colors.borderSubtle }]}>
              <TouchableOpacity
                onPress={() => setAuthTab('signin')}
                style={[
                  styles.subTab,
                  authTab === 'signin' && { borderBottomColor: colors.accentPrimary },
                ]}
              >
                <Text
                  style={[
                    styles.subTabText,
                    { color: authTab === 'signin' ? colors.accentPrimary : colors.textMuted },
                  ]}
                >
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setAuthTab('register')}
                style={[
                  styles.subTab,
                  authTab === 'register' && { borderBottomColor: colors.accentPrimary },
                ]}
              >
                <Text
                  style={[
                    styles.subTabText,
                    { color: authTab === 'register' ? colors.accentPrimary : colors.textMuted },
                  ]}
                >
                  Register Pod
                </Text>
              </TouchableOpacity>
            </View>

            <GradientCard style={styles.inputCard}>
              {authTab === 'register' ? (
                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                    Full Name
                  </Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Enter athlete full name"
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.bgInner,
                        borderColor: colors.borderSubtle,
                        color: colors.textPrimary,
                      },
                    ]}
                  />
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                  Athlete Email
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="athlete@club.com"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.bgInner,
                      borderColor: colors.borderSubtle,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.fieldLabelRow}>
                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                    Password
                  </Text>
                  <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
                    <Text style={[styles.toggleShow, { color: colors.accentPrimary }]}>
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="••••••••••••"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.bgInner,
                      borderColor: colors.borderSubtle,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>
            </GradientCard>

            <AppButton
              label={
                submitting
                  ? 'Authenticating...'
                  : authTab === 'signin'
                    ? 'Sign In as Athlete  →'
                    : 'Register Telemetry Pod  →'
              }
              disabled={submitting}
              onPress={handleAuthenticate}
              variant="primary"
            />
          </View>
        ) : (
          <View style={styles.formStack}>
            <GradientCard highlightBorder style={styles.tacticalBanner}>
              <View style={styles.tacticalTop}>
                <BadgePill label="Pitch-Side Tactical Node • SUPABASE AUTH" tone="connected" dot />
                <BadgePill label="Staff Auth" tone="orchid" />
              </View>
              <Text style={[styles.tacticalDesc, { color: colors.textMuted }]}>
                Authenticate with your club staff credentials to inspect live squad readiness and injury clearance status.
              </Text>
            </GradientCard>

            <GradientCard style={styles.inputCard}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                  Club Invite / Franchise Code (Optional)
                </Text>
                <TextInput
                  value={clubCode}
                  onChangeText={setClubCode}
                  autoCapitalize="characters"
                  placeholder="HARLEQ2026"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.bgInner,
                      borderColor: colors.borderSubtle,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                  Staff Email
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholder="coach@club.com"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.bgInner,
                      borderColor: colors.borderSubtle,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                  Password
                </Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  placeholder="••••••••••••"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.bgInner,
                      borderColor: colors.borderSubtle,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.fieldLabelRow}>
                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                    2FA Token (Optional)
                  </Text>
                  <Text style={[styles.otpCountdown, { color: colors.accentSecondary }]}>
                    {otpRemaining}s WINDOW
                  </Text>
                </View>
                <View style={styles.otpRow}>
                  {otpDigits.map((digit, index) => (
                    <TextInput
                      key={index}
                      value={digit}
                      maxLength={1}
                      keyboardType="numeric"
                      onChangeText={(txt) =>
                        setOtpDigits((prev) => prev.map((d, i) => (i === index ? txt : d)))
                      }
                      style={[
                        styles.otpBox,
                        {
                          backgroundColor: colors.bgInner,
                          borderColor: colors.borderSubtle,
                          color: colors.textPrimary,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>

              <View
                style={[
                  styles.matchModeRow,
                  { backgroundColor: colors.bgInner, borderColor: colors.borderSubtle },
                ]}
              >
                <View style={styles.matchModeText}>
                  <Text style={[styles.matchModeTitle, { color: colors.textPrimary }]}>
                    Match Day Session Mode
                  </Text>
                  <Text style={[styles.matchModeSub, { color: colors.textMuted }]}>
                    Persist encrypted AsyncStorage session token
                  </Text>
                </View>
                <Switch
                  value={matchDayMode}
                  onValueChange={setMatchDayMode}
                  trackColor={{ false: colors.borderSubtle, true: colors.accentPrimary }}
                  thumbColor={colors.textOnAccent}
                />
              </View>
            </GradientCard>

            <AppButton
              label={submitting ? 'Authenticating...' : 'Authenticate Pitch-Side Console  →'}
              disabled={submitting}
              onPress={handleAuthenticate}
              variant="primary"
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  roleSwitcher: {
    flexDirection: 'row',
    borderRadius: radii.pill,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  roleBtnText: {
    ...typography.captionBold,
    fontSize: 13,
  },
  errorBanner: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  errorText: {
    ...typography.captionBold,
  },
  formStack: {
    gap: spacing.lg,
  },
  subTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  subTab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  subTabText: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  inputCard: {
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldLabel: {
    ...typography.captionBold,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  toggleShow: {
    ...typography.captionBold,
  },
  input: {
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    fontWeight: '500',
  },
  tacticalBanner: {
    gap: spacing.sm,
  },
  tacticalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  tacticalDesc: {
    ...typography.captionLabel,
    lineHeight: 18,
  },
  otpCountdown: {
    ...typography.micro,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
  },
  matchModeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  matchModeText: {
    flex: 1,
    gap: 2,
  },
  matchModeTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  matchModeSub: {
    ...typography.captionLabel,
  },
});
