import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  gradient04Dark,
  gradient04Light,
  ThemeMode,
  ThemePalette,
} from '@athletefit/design-system/theme';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemePalette;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'dark',
  colors: gradient04Dark,
  setMode: () => {},
  toggleMode: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('dark');

  const value = useMemo<ThemeContextValue>(() => {
    const colors = mode === 'dark' ? gradient04Dark : gradient04Light;
    return {
      mode,
      colors,
      setMode,
      toggleMode: () => setMode((prev) => (prev === 'dark' ? 'light' : 'dark')),
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
