import { AccentColor } from '@/types';

export const ACCENT_HEX: Record<AccentColor, string> = {
  kiwi: '#8E466D',
  orange: '#f97316',
  blue: '#3b82f6',
  green: '#22c55e',
  purple: '#a855f7',
  red: '#ef4444',
  pink: '#ec4899',
  teal: '#14b8a6',
  indigo: '#6366f1',
  cyan: '#06b6d4',
  lime: '#84cc16',
  amber: '#f59e0b',
};

export const ACCENT_OPTIONS: { name: string; value: AccentColor }[] = [
  { name: 'Kiwi', value: 'kiwi' },
  { name: 'Orange', value: 'orange' },
  { name: 'Blue', value: 'blue' },
  { name: 'Green', value: 'green' },
  { name: 'Purple', value: 'purple' },
  { name: 'Red', value: 'red' },
  { name: 'Pink', value: 'pink' },
  { name: 'Teal', value: 'teal' },
  { name: 'Indigo', value: 'indigo' },
  { name: 'Cyan', value: 'cyan' },
  { name: 'Lime', value: 'lime' },
  { name: 'Amber', value: 'amber' },
];

export function getAccentHex(accentColor: AccentColor, enableColorIntegration = true): string {
  if (!enableColorIntegration) return '#6b7280';
  return ACCENT_HEX[accentColor] ?? ACCENT_HEX.kiwi;
}

export const lightTheme = {
  background: '#f9fafb',
  surface: '#ffffff',
  surfaceSecondary: '#f3f4f6',
  text: '#111827',
  textSecondary: '#6b7280',
  border: '#e5e7eb',
  error: '#ef4444',
};

export const darkTheme = {
  background: '#09090b',
  surface: '#18181b',
  surfaceSecondary: '#27272a',
  text: '#f4f4f5',
  textSecondary: '#a1a1aa',
  border: '#3f3f46',
  error: '#f87171',
};

export function getThemeColors(theme: 'light' | 'dark') {
  return theme === 'dark' ? darkTheme : lightTheme;
}

export const THUMBNAIL_SIZES = {
  small: 100,
  medium: 140,
  large: 180,
};
