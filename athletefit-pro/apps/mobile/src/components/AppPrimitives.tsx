import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { radii, spacing, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../theme/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  highlightBorder?: boolean;
}

export function GradientCard({
  children,
  style,
  elevated = false,
  highlightBorder = false,
}: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? colors.bgElevated : colors.bgSurface,
          borderColor: highlightBorder ? colors.accentPrimary : colors.borderSubtle,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  style?: ViewStyle;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) {
  const { colors } = useTheme();

  const backgroundColor =
    variant === 'primary'
      ? colors.accentPrimary
      : variant === 'secondary'
        ? colors.bgButtonSecondary
        : variant === 'danger'
          ? colors.dangerBg
          : 'transparent';

  const borderColor =
    variant === 'ghost'
      ? colors.borderSubtle
      : variant === 'danger'
        ? colors.statusDanger
        : 'transparent';

  const textColor =
    variant === 'primary'
      ? colors.textOnAccent
      : variant === 'danger'
        ? colors.statusDanger
        : colors.textPrimary;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor,
          borderColor,
          borderWidth: borderColor === 'transparent' ? 0 : 1,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

interface BadgePillProps {
  label: string;
  tone?: 'lime' | 'orchid' | 'violet' | 'connected' | 'warning' | 'danger' | 'neutral';
  dot?: boolean;
}

export function BadgePill({ label, tone = 'lime', dot = false }: BadgePillProps) {
  const { colors } = useTheme();

  const toneMap = {
    lime: { bg: colors.accentPrimarySoft, fg: colors.accentPrimary, border: colors.accentPrimary },
    orchid: { bg: colors.accentSecondarySoft, fg: colors.accentSecondary, border: colors.accentSecondary },
    violet: { bg: colors.accentTertiarySoft, fg: colors.textPrimary, border: colors.accentTertiary },
    connected: { bg: colors.successBg, fg: colors.statusConnected, border: colors.statusConnected },
    warning: { bg: colors.warningBg, fg: colors.statusWarning, border: colors.statusWarning },
    danger: { bg: colors.dangerBg, fg: colors.statusDanger, border: colors.statusDanger },
    neutral: { bg: colors.bgInner, fg: colors.textMuted, border: colors.borderSubtle },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: toneMap.bg, borderColor: toneMap.border }]}>
      {dot ? <View style={[styles.badgeDot, { backgroundColor: toneMap.fg }]} /> : null}
      <Text style={[styles.badgeText, { color: toneMap.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

interface PillChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}

export function PillChip({ label, selected = false, onPress }: PillChipProps) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.accentPrimary : colors.bgInner,
          borderColor: selected ? colors.accentPrimary : colors.borderSubtle,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          { color: selected ? colors.textOnAccent : colors.textPrimary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface StackHeaderProps {
  title: string;
  subtitle?: string;
  step?: number;
  totalSteps?: number;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function StackHeader({
  title,
  subtitle,
  step,
  totalSteps = 5,
  onBack,
  rightSlot,
}: StackHeaderProps) {
  const { colors } = useTheme();
  const pct = step ? Math.min(100, Math.round((step / totalSteps) * 100)) : 0;

  return (
    <View style={[styles.headerWrap, { borderBottomColor: colors.borderSubtle }]}>
      <View style={styles.headerRow}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={[styles.backBtn, { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle }]}
          >
            <Text style={[styles.backText, { color: colors.textPrimary }]}>←</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.headerSubtitle, { color: colors.textMuted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <View style={styles.headerRight}>{rightSlot ?? <View style={styles.headerSpacer} />}</View>
      </View>

      {step ? (
        <View style={styles.progressSection}>
          <View style={styles.progressLabels}>
            <Text style={[styles.stepLabel, { color: colors.accentPrimary }]}>
              STEP {String(step).padStart(2, '0')} OF {String(totalSteps).padStart(2, '0')}
            </Text>
            <Text style={[styles.stepPct, { color: colors.textMuted }]}>{pct}% Complete</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.bgSurface }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${pct}%`, backgroundColor: colors.accentPrimary },
              ]}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  button: {
    minHeight: 50,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    ...typography.micro,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  chip: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: {
    ...typography.captionBold,
  },
  headerWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSpacer: {
    width: 38,
    height: 38,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...typography.heading2,
    fontSize: 16,
  },
  headerSubtitle: {
    ...typography.captionLabel,
    fontSize: 11,
    marginTop: 1,
  },
  headerRight: {
    minWidth: 38,
    alignItems: 'flex-end',
  },
  progressSection: {
    gap: 6,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepLabel: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  stepPct: {
    ...typography.captionLabel,
    fontSize: 11,
  },
  progressTrack: {
    height: 6,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: radii.pill,
  },
});
