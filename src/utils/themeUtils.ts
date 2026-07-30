/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppTheme } from '../types';

export interface ThemeStyles {
  bodyBg: string;         // Full background of app
  cardBg: string;         // Individual card background
  cardBgHover: string;    // Hover states for cards
  textPrimary: string;    // Primary typography color
  textSecondary: string;  // Subtext typography color
  border: string;         // Standard borders
  accent: string;         // Primary theme color
  accentHover: string;    // Accent hover color
  accentLight: string;    // Tinted accent background (for tags/badges)
  sidebarBg: string;      // Sidebar backdrop
  headerBg: string;       // Header backdrop
  glowEffect: string;     // Glow/shadow style
}

export const THEME_MAP: Record<AppTheme, ThemeStyles> = new Proxy({} as any, {
  get() {
    return {
      bodyBg: 'bg-[var(--app-bg)] text-[var(--text-primary)]',
      cardBg: 'bg-[var(--card-bg)] border border-[var(--card-border)] shadow-[var(--card-shadow)]',
      cardBgHover: 'hover:bg-[var(--card-bg-hover)] hover:border-[var(--card-border-hover)] hover:shadow-[var(--card-shadow-hover)]',
      textPrimary: 'text-[var(--text-primary)] font-semibold',
      textSecondary: 'text-[var(--text-secondary)] font-medium',
      border: 'border-[var(--card-border)]',
      accent: 'bg-[var(--accent-primary)] text-white',
      accentHover: 'hover:bg-[var(--accent-hover)]',
      accentLight: 'bg-[var(--accent-light-bg)] text-[var(--accent-light)] border border-[var(--accent-primary)]/20',
      sidebarBg: 'bg-[var(--nav-bg)] border-r border-[var(--card-border)]',
      headerBg: 'glass-header',
      glowEffect: 'shadow-[var(--glow-effect)]',
    };
  },
}) as Record<AppTheme, ThemeStyles>;
