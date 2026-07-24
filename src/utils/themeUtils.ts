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

const baseThemeMap: Record<string, ThemeStyles> = {
  light: {
    bodyBg: 'bg-[#E3E3FF] text-[#1A1A1A]',
    cardBg: 'bg-white border border-[#E5E5E5] shadow-[0_8px_30px_rgba(0,0,0,0.04)]',
    cardBgHover: 'hover:bg-slate-50 hover:border-slate-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]',
    textPrimary: 'text-[#1A1A1A] font-semibold',
    textSecondary: 'text-[#4A4A4A] font-medium',
    border: 'border-[#E5E5E5]',
    accent: 'bg-[#0056D2] text-white shadow-md shadow-[#0056D2]/10',
    accentHover: 'hover:bg-[#0046B2]',
    accentLight: 'bg-[#0056D2]/10 text-[#0056D2] border border-[#0056D2]/20',
    sidebarBg: 'bg-white border-r border-[#E5E5E5]',
    headerBg: 'bg-white/90 backdrop-blur-md border-b border-[#E5E5E5]',
    glowEffect: 'shadow-[0_12px_40px_rgba(0,86,210,0.06)]',
  },
  dark: {
    bodyBg: 'bg-[#15151a] text-[#a0a0a5]',
    cardBg: 'bg-[#16151a] border border-[#17161b] shadow-none',
    cardBgHover: 'hover:bg-[#16151a] hover:border-[#252a3d] hover:shadow-[0_0_12px_rgba(99,97,240,0.03)]',
    textPrimary: 'text-white font-semibold',
    textSecondary: 'text-[#a0a0a5]',
    border: 'border-[#17161b]',
    accent: 'bg-[#6361f0] text-white',
    accentHover: 'hover:bg-[#7a78f5]',
    accentLight: 'bg-[#1a1a2e] text-[#8a83e4] border border-[#6361f0]/20',
    sidebarBg: 'bg-[#0f0f12] border-r border-[#17161b]',
    headerBg: 'bg-[#252a3d] border-b border-[#17161b]',
    glowEffect: 'shadow-none border-[#17161b]',
  },
  amoled: {
    bodyBg: 'bg-black text-neutral-100',
    cardBg: 'bg-[#0a0a0a] border border-neutral-900 shadow-[0_4px_30px_rgba(0,0,0,0.8)]',
    cardBgHover: 'hover:bg-[#121212] hover:border-neutral-800',
    textPrimary: 'text-neutral-50 font-medium',
    textSecondary: 'text-neutral-400 font-normal',
    border: 'border-neutral-900',
    accent: 'bg-purple-600 text-white',
    accentHover: 'hover:bg-purple-700',
    accentLight: 'bg-purple-950/50 text-purple-300 border border-purple-900/50',
    sidebarBg: 'bg-[#000000] border-r border-neutral-900',
    headerBg: 'bg-black/90 backdrop-blur-md border-b border-neutral-900',
    glowEffect: 'shadow-[0_0_20px_rgba(168,85,247,0.25)]',
  },
};

export const THEME_MAP: Record<AppTheme, ThemeStyles> = new Proxy(baseThemeMap, {
  get(target, prop: string) {
    if (typeof prop === 'string' && prop in target) {
      return target[prop];
    }
    return target.dark;
  },
}) as Record<AppTheme, ThemeStyles>;
