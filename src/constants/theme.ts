/**
 * Design tokens for the app: colors (light/dark), typography, spacing, radii.
 * A single accent color drives the minimalistic look across both schemes.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0B0B0F',
    textSecondary: '#5A5F6B',
    textTertiary: '#9096A1',
    background: '#F7F8FA',
    card: '#FFFFFF',
    backgroundElement: '#F0F1F4',
    backgroundSelected: '#E6E8EC',
    border: '#E7E9EE',
    accent: '#4F46E5',
    accentSoft: '#ECEBFC',
    onAccent: '#FFFFFF',
    success: '#16A34A',
    danger: '#DC2626',
    warning: '#D97706',
  },
  dark: {
    text: '#F4F5F7',
    textSecondary: '#9BA1AD',
    textTertiary: '#6B7280',
    background: '#0A0A0C',
    card: '#151518',
    backgroundElement: '#1C1C21',
    backgroundSelected: '#26262D',
    border: '#26262C',
    accent: '#7C7CF5',
    accentSoft: '#1E1D3A',
    onAccent: '#0A0A0C',
    success: '#4ADE80',
    danger: '#F87171',
    warning: '#FBBF24',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ThemePalette = (typeof Colors)['light'];

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
  seven: 48,
  eight: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
