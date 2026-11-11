import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii, typography } from '@athletefit/design-system/theme';
import { useTheme } from '../theme/ThemeContext';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  const { colors } = useTheme();
  const boxSize = compact ? 34 : 68;

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.halo,
          {
            width: boxSize + (compact ? 6 : 14),
            height: boxSize + (compact ? 6 : 14),
            borderRadius: (boxSize + 14) / 2,
            backgroundColor: colors.accentPrimarySoft,
            borderColor: colors.accentPrimary,
          },
        ]}
      >
        <View
          style={[
            styles.emblem,
            {
              width: boxSize,
              height: boxSize,
              borderRadius: boxSize / 2,
              backgroundColor: colors.bgSurface,
              borderColor: colors.accentSecondary,
            },
          ]}
        >
          <Text
            style={[
              styles.mark,
              {
                color: colors.accentPrimary,
                fontSize: compact ? 14 : 24,
              },
            ]}
          >
            AF
          </Text>
          {!compact ? (
            <View style={[styles.pulseDot, { backgroundColor: colors.accentSecondary }]} />
          ) : null}
        </View>
      </View>
      {compact ? (
        <Text style={[styles.wordmark, { color: colors.textPrimary }]}>
          AthleteFit <Text style={{ color: colors.accentPrimary }}>Pro</Text>
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  halo: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  emblem: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    position: 'relative',
  },
  mark: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  pulseDot: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  wordmark: {
    ...typography.heading2,
    fontWeight: '700',
  },
});
