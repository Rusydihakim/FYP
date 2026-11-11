export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  mode: ThemeMode;
  bgApp: string;
  bgSurface: string;
  bgInner: string;
  bgElevated: string;
  bgButtonSecondary: string;
  textPrimary: string;
  textMuted: string;
  textOnAccent: string;
  accentPrimary: string;
  accentSecondary: string;
  accentTertiary: string;
  accentDeep: string;
  borderSubtle: string;
  statusConnected: string;
  statusDisconnected: string;
  statusWarning: string;
  statusDanger: string;
  zone1: string;
  zone23: string;
  zone4: string;
  zone5: string;
  coachBubbleBg: string;
  coachBubbleText: string;
  successBg: string;
  warningBg: string;
  dangerBg: string;
  accentPrimarySoft: string;
  accentSecondarySoft: string;
  accentTertiarySoft: string;
}

export const gradient04Dark: ThemePalette = {
  mode: 'dark',
  bgApp: '#160E33',
  bgSurface: '#251852',
  bgInner: '#1B123E',
  bgElevated: '#2F1F66',
  bgButtonSecondary: '#382578',
  textPrimary: '#F5F2FC',
  textMuted: '#A898D0',
  textOnAccent: '#1E1545',
  accentPrimary: '#D8F878',
  accentSecondary: '#E47CB8',
  accentTertiary: '#9448B0',
  accentDeep: '#332277',
  borderSubtle: '#422D85',
  statusConnected: '#34D399',
  statusDisconnected: '#94A3B8',
  statusWarning: '#FB923C',
  statusDanger: '#F87171',
  zone1: '#38BDF8',
  zone23: '#4ADE80',
  zone4: '#FB923C',
  zone5: '#F87171',
  coachBubbleBg: '#DDC8E5',
  coachBubbleText: '#1E1545',
  successBg: 'rgba(52, 211, 153, 0.14)',
  warningBg: 'rgba(251, 146, 60, 0.14)',
  dangerBg: 'rgba(248, 113, 113, 0.14)',
  accentPrimarySoft: 'rgba(216, 248, 120, 0.14)',
  accentSecondarySoft: 'rgba(228, 124, 184, 0.16)',
  accentTertiarySoft: 'rgba(148, 72, 176, 0.22)',
};

export const gradient04Light: ThemePalette = {
  mode: 'light',
  bgApp: '#FAF8FD',
  bgSurface: '#FFFFFF',
  bgInner: '#F3EEF9',
  bgElevated: '#F3EEF9',
  bgButtonSecondary: '#E6DCF5',
  textPrimary: '#1E1545',
  textMuted: '#695696',
  textOnAccent: '#FFFFFF',
  accentPrimary: '#9448B0',
  accentSecondary: '#E47CB8',
  accentTertiary: '#332277',
  accentDeep: '#332277',
  borderSubtle: '#E6DCF5',
  statusConnected: '#059669',
  statusDisconnected: '#64748B',
  statusWarning: '#EA580C',
  statusDanger: '#DC2626',
  zone1: '#0284C7',
  zone23: '#16A34A',
  zone4: '#EA580C',
  zone5: '#DC2626',
  coachBubbleBg: '#EFE7F8',
  coachBubbleText: '#1E1545',
  successBg: 'rgba(5, 150, 105, 0.10)',
  warningBg: 'rgba(234, 88, 12, 0.10)',
  dangerBg: 'rgba(220, 38, 38, 0.10)',
  accentPrimarySoft: 'rgba(148, 72, 176, 0.12)',
  accentSecondarySoft: 'rgba(228, 124, 184, 0.16)',
  accentTertiarySoft: 'rgba(51, 34, 119, 0.12)',
};

export const typography = {
  displayBoldMobile: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading1: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const },
  heading2: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  metricStatLg: { fontSize: 40, lineHeight: 44, fontWeight: '800' as const },
  metricBold: { fontSize: 20, lineHeight: 24, fontWeight: '700' as const },
  bodyMedium: { fontSize: 15, lineHeight: 22, fontWeight: '500' as const },
  bodyRegular: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  captionBold: { fontSize: 12, lineHeight: 16, fontWeight: '700' as const },
  captionLabel: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  micro: { fontSize: 10, lineHeight: 14, fontWeight: '700' as const },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
};
