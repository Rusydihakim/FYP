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
import { useTheme } from '../../theme/ThemeContext';
import {
  AppButton,
  BadgePill,
  GradientCard,
  StackHeader,
} from '../../components/AppPrimitives';

interface UnifiedAuthScreenProps {
  onBack: () => void;
  onAthleteSuccess: (isNewRegistration: boolean) => void;
  onCoachSuccess: () => void;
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

  // Athlete fields
  const [fullName, setFullName] = useState('Eliya Sofea (Fly-half)');
  const [athleteEmail, setAthleteEmail] = useState('eliya.sofea@harlequins.club');
  const [athleteKey, setAthleteKey] = useState('TelemetryPass2026!');
  const [faceIdVerified, setFaceIdVerified] = useState(false);

  // Coach fields
  const [clubId, setClubId] = useState('HARLEQUINS-RFC-1ST');
  const [staffHandle, setStaffHandle] = useState('coach.vance@harlequins.co.uk');
  const [masterKey, setMasterKey] = useState('TacticalNode#99');
  const [otpDigits] = useState(['8', '4', '2', '9', '1', '0']);
  const [otpRemaining, setOtpRemaining] = useState(24);
  const [matchDayMode, setMatchDayMode] = useState(true);

  useEffect(() => {
    if (role !== 'coach') return;
    const timer = setInterval(() => {
      setOtpRemaining((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [role]);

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
            onPress={() => setRole('athlete')}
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
            onPress={() => setRole('coach')}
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

            <GradientCard style={styles.biometricCard}>
              <View style={styles.biometricRow}>
                <View style={styles.biometricTextCol}>
                  <Text style={[styles.biometricTitle, { color: colors.textPrimary }]}>
                    Biometric Pass • Face ID
                  </Text>
                  <Text style={[styles.biometricSub, { color: colors.textMuted }]}>
                    {faceIdVerified
                      ? 'Identity verified • Encrypted token unlocked'
                      : 'Instant vault sign-in for registered telemetry pod'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setFaceIdVerified(true)}
                  style={[
                    styles.faceIdBtn,
                    {
                      backgroundColor: faceIdVerified
                        ? colors.successBg
                        : colors.accentPrimarySoft,
                      borderColor: faceIdVerified
                        ? colors.statusConnected
                        : colors.accentPrimary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.faceIdBtnText,
                      {
                        color: faceIdVerified
                          ? colors.statusConnected
                          : colors.accentPrimary,
                      },
                    ]}
                  >
                    {faceIdVerified ? '✓ Verified' : 'Authorize'}
                  </Text>
                </TouchableOpacity>
              </View>
            </GradientCard>

            <GradientCard style={styles.inputCard}>
              {authTab === 'register' ? (
                <View style={styles.fieldGroup}>
                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                    Full Name & Position
                  </Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Eliya Sofea (Fly-half)"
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
                  value={athleteEmail}
                  onChangeText={setAthleteEmail}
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
                    Telemetry Key / Password
                  </Text>
                  <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
                    <Text style={[styles.toggleShow, { color: colors.accentPrimary }]}>
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  value={athleteKey}
                  onChangeText={setAthleteKey}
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
                authTab === 'signin' ? 'Sign In as Athlete  →' : 'Register Telemetry Pod  →'
              }
              onPress={() => onAthleteSuccess(authTab === 'register')}
              variant="primary"
            />
          </View>
        ) : (
          <View style={styles.formStack}>
            <GradientCard highlightBorder style={styles.tacticalBanner}>
              <View style={styles.tacticalTop}>
                <BadgePill label="Pitch-Side Tactical Node • LIVE DOCK" tone="connected" dot />
                <BadgePill label="Staff Auth" tone="orchid" />
              </View>
              <Text style={[styles.tacticalDesc, { color: colors.textMuted }]}>
                Connect directly to Twickenham Pitch Node A telemetry, GPS RTK relays, and squad readiness alerts.
              </Text>
            </GradientCard>

            <GradientCard style={styles.inputCard}>
              <View style={styles.fieldGroup}>
                <View style={styles.fieldLabelRow}>
                  <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                    Club Franchise ID
                  </Text>
                  <BadgePill label="Verified Club Node" tone="connected" />
                </View>
                <TextInput
                  value={clubId}
                  onChangeText={setClubId}
                  autoCapitalize="characters"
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
                  Staff Master Handle
                </Text>
                <TextInput
                  value={staffHandle}
                  onChangeText={setStaffHandle}
                  autoCapitalize="none"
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
                  Master Tactical Key
                </Text>
                <TextInput
                  value={masterKey}
                  onChangeText={setMasterKey}
                  secureTextEntry={!showPassword}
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
                    2FA Authenticator Challenge
                  </Text>
                  <Text style={[styles.otpCountdown, { color: colors.accentSecondary }]}>
                    {otpRemaining}s REMAINING
                  </Text>
                </View>
                <View style={styles.otpRow}>
                  {otpDigits.map((digit, index) => (
                    <View
                      key={`${index}-${digit}`}
                      style={[
                        styles.otpBox,
                        {
                          backgroundColor: colors.bgInner,
                          borderColor: colors.accentPrimary,
                        },
                      ]}
                    >
                      <Text style={[styles.otpDigit, { color: colors.textPrimary }]}>
                        {digit}
                      </Text>
                    </View>
                  ))}
                </View>
                <TouchableOpacity onPress={() => setOtpRemaining(30)}>
                  <Text style={[styles.resendLink, { color: colors.accentPrimary }]}>
                    Resend Token
                  </Text>
                </TouchableOpacity>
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
                    Keep pitch-side console authenticated for 12 hours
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
              label="Authenticate Pitch-Side Console  →"
              onPress={onCoachSuccess}
              variant="primary"
            />

            <View
              style={[
                styles.gatewayFooter,
                { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
              ]}
            >
              <Text style={[styles.gatewayTitle, { color: colors.textMuted }]}>
                FIELD GATEWAY TELEMETRY
              </Text>
              <Text style={[styles.gatewayMeta, { color: colors.textPrimary }]}>
                Twickenham Pitch Node A • GPS RTK FIX 0.02m • ANT+ Ultra-Wideband
              </Text>
            </View>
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
  biometricCard: {
    padding: spacing.md,
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  biometricTextCol: {
    flex: 1,
    gap: 2,
  },
  biometricTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  biometricSub: {
    ...typography.captionLabel,
  },
  faceIdBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  faceIdBtnText: {
    ...typography.captionBold,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpDigit: {
    ...typography.metricBold,
  },
  resendLink: {
    ...typography.captionBold,
    alignSelf: 'flex-end',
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
  gatewayFooter: {
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
    alignItems: 'center',
  },
  gatewayTitle: {
    ...typography.micro,
    letterSpacing: 0.7,
  },
  gatewayMeta: {
    ...typography.captionLabel,
    textAlign: 'center',
  },
});
