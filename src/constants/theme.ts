import { ThemeMode } from '../types';

/** Brand / CTAs */
export const FIGMA_BLUE = '#3B82F6';
export const GRADIENT_PRIMARY = ['#2563EB', '#1D4ED8'] as const;
export const GRADIENT_SECONDARY = ['#0D9488', '#DB2777'] as const;

export const DARK = {
  bg: '#0B1120',
  bgElevated: '#1E293B',
  card: 'rgba(30, 41, 59, 0.94)',
  cardBorder: 'rgba(148, 163, 184, 0.1)',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  textSubtle: '#64748B',
  glowPrimary: 'rgba(59, 130, 246, 0.2)',
  glowSecondary: 'rgba(236, 72, 153, 0.18)',
  overlay: 'rgba(15, 23, 42, 0.88)',
  /** Positive cashflow */
  success: '#22C55E',
  danger: '#F87171',
  tabBar: 'rgba(15, 23, 42, 0.96)',
  /** Bottom nav surface */
  navSurface: 'rgba(15, 23, 42, 0.92)',
  navBorder: 'rgba(255,255,255,0.06)',
  tabIconActive: '#F8FAFC',
  tabIconInactive: '#64748B',
  tabLabelActive: '#F1F5F9',
  tabLabelInactive: '#64748B',
  accent: '#38BDF8',
};

export const LIGHT = {
  bg: '#F1F5F9',
  bgElevated: '#FFFFFF',
  card: 'rgba(255,255,255,0.97)',
  cardBorder: 'rgba(15, 23, 42, 0.07)',
  text: '#0F172A',
  textMuted: '#475569',
  textSubtle: '#64748B',
  glowPrimary: 'rgba(37, 99, 235, 0.12)',
  glowSecondary: 'rgba(219, 39, 119, 0.1)',
  overlay: 'rgba(241, 245, 249, 0.92)',
  success: '#16A34A',
  danger: '#DC2626',
  tabBar: 'rgba(255, 255, 255, 0.96)',
  navSurface: 'rgba(255, 255, 255, 0.98)',
  navBorder: 'rgba(15, 23, 42, 0.08)',
  tabIconActive: '#0F172A',
  tabIconInactive: '#94A3B8',
  tabLabelActive: '#0F172A',
  tabLabelInactive: '#94A3B8',
  accent: '#2563EB',
};

export type ThemeColors = typeof DARK;

export function getColors(mode: ThemeMode): ThemeColors {
  return mode === 'dark' ? DARK : LIGHT;
}

export const RADIUS = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
};
