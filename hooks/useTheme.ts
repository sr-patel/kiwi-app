import { useMemo } from 'react';
import { useAppStore } from '@/store';
import { getAccentHex, getThemeColors } from '@/constants/theme';

export function useTheme() {
  const theme = useAppStore((s) => s.theme);
  const accentColor = useAppStore((s) => s.accentColor);
  const enableColorIntegration = useAppStore((s) => s.enableColorIntegration);

  return useMemo(
    () => ({
      theme,
      colors: getThemeColors(theme),
      accent: getAccentHex(accentColor, enableColorIntegration ?? true),
      isDark: theme === 'dark',
    }),
    [theme, accentColor, enableColorIntegration],
  );
}
