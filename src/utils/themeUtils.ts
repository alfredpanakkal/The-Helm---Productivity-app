/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppTheme, ThemePreference } from '../types';

export interface ThemeStyles {
  bodyBg: string;
  cardBg: string;
  cardBgHover: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentHover: string;
  accentLight: string;
  sidebarBg: string;
  headerBg: string;
  glowEffect: string;
}

/** Map stored theme choices to the supported Helm appearance without losing intent. */
export const normalizeThemePreference = (preference?: ThemePreference | string | null): ThemePreference => {
  if (preference === 'system') return 'system';
  if (preference === 'dark' || preference === 'amoled') return 'dark';
  if (preference === 'light' || preference === 'slate' || preference === 'emerald' || preference === 'indigo' || preference === 'sand') return 'light';
  return 'system';
};

/** Resolve the saved preference against the current operating-system theme. */
export const resolveActiveTheme = (preference: ThemePreference | string | null | undefined, systemTheme: 'light' | 'dark'): AppTheme => {
  const normalized = normalizeThemePreference(preference);
  return normalized === 'system' ? systemTheme : normalized;
};

export const THEME_MAP: Record<AppTheme, ThemeStyles> = new Proxy({} as any, {
  get() {
    return {
      bodyBg: 'bg-[var(--app-bg)] text-[var(--text-primary)]',
      cardBg: 'bg-[var(--card-bg)] border border-[var(--card-border)] shadow-[var(--card-shadow)]',
      cardBgHover: 'hover:bg-[var(--card-bg-hover)] hover:border-[var(--card-border-hover)] hover:shadow-[var(--card-shadow-hover)]',
      textPrimary: 'text-[var(--text-primary)] font-semibold',
      textSecondary: 'text-[var(--text-secondary)] font-medium',
      border: 'border-[var(--card-border)]',
      accent: 'bg-[var(--accent-primary)] text-[var(--accent-foreground)]',
      accentHover: 'hover:bg-[var(--accent-hover)]',
      accentLight: 'bg-[var(--accent-light-bg)] text-[var(--accent-light)] border border-[var(--accent-primary)]/20',
      sidebarBg: 'bg-[var(--nav-bg)] border-r border-[var(--card-border)]',
      headerBg: 'glass-header',
      glowEffect: 'shadow-[var(--glow-effect)]',
    };
  },
}) as Record<AppTheme, ThemeStyles>;
