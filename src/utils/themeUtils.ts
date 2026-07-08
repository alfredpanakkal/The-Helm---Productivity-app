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

export const THEME_MAP: Record<AppTheme, ThemeStyles> = {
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
    bodyBg: 'bg-[#0e0e11] text-neutral-200',
    cardBg: 'bg-[#18181c] border border-neutral-800 shadow-xl shadow-black/20',
    cardBgHover: 'hover:bg-[#1f1f25] hover:border-neutral-700',
    textPrimary: 'text-neutral-100 font-medium',
    textSecondary: 'text-neutral-400 font-normal',
    border: 'border-neutral-800',
    accent: 'bg-indigo-500 text-white',
    accentHover: 'hover:bg-indigo-600',
    accentLight: 'bg-indigo-950/40 text-indigo-300 border border-indigo-900/50',
    sidebarBg: 'bg-[#121215] border-r border-neutral-800',
    headerBg: 'bg-[#18181c]/90 backdrop-blur-md border-b border-neutral-800',
    glowEffect: 'shadow-[0_0_15px_rgba(99,102,241,0.15)]',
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
  ocean: {
    bodyBg: 'bg-[#080f1e] text-slate-200',
    cardBg: 'bg-[#0e172a] border border-sky-950/80 shadow-xl shadow-black/30',
    cardBgHover: 'hover:bg-[#15233c] hover:border-sky-900',
    textPrimary: 'text-slate-100 font-medium',
    textSecondary: 'text-slate-400 font-normal',
    border: 'border-sky-950/80',
    accent: 'bg-sky-500 text-white',
    accentHover: 'hover:bg-sky-600',
    accentLight: 'bg-sky-950/50 text-sky-300 border border-sky-900/50',
    sidebarBg: 'bg-[#050a14] border-r border-sky-950/80',
    headerBg: 'bg-[#0e172a]/95 backdrop-blur-md border-b border-sky-950/80',
    glowEffect: 'shadow-[0_0_20px_rgba(14,165,233,0.15)]',
  },
  forest: {
    bodyBg: 'bg-[#060a08] text-stone-200',
    cardBg: 'bg-[#0e1411] border border-[#1b2b22]/80 shadow-xl shadow-black/30',
    cardBgHover: 'hover:bg-[#141f1a] hover:border-[#233a2e]',
    textPrimary: 'text-stone-100 font-medium',
    textSecondary: 'text-stone-400 font-normal',
    border: 'border-[#1b2b22]/80',
    accent: 'bg-emerald-600 text-white',
    accentHover: 'hover:bg-emerald-700',
    accentLight: 'bg-emerald-950/50 text-emerald-300 border border-emerald-900/30',
    sidebarBg: 'bg-[#030605] border-r border-[#1b2b22]/80',
    headerBg: 'bg-[#0e1411]/95 backdrop-blur-md border-b border-[#1b2b22]/80',
    glowEffect: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
  },
  glass: {
    bodyBg: 'bg-[#0f0a1d] text-white bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-950 via-[#0f0a1d] to-[#040209]',
    cardBg: 'bg-white/[0.03] backdrop-blur-xl border border-white/10 shadow-2xl',
    cardBgHover: 'hover:bg-white/[0.06] hover:border-white/15',
    textPrimary: 'text-white font-medium',
    textSecondary: 'text-neutral-300/80 font-normal',
    border: 'border-white/10',
    accent: 'bg-pink-600 text-white border border-pink-500/20 shadow-lg shadow-pink-500/10',
    accentHover: 'hover:bg-pink-700',
    accentLight: 'bg-pink-950/30 text-pink-300 border border-pink-900/30',
    sidebarBg: 'bg-black/20 backdrop-blur-2xl border-r border-white/5',
    headerBg: 'bg-white/[0.01] backdrop-blur-2xl border-b border-white/5',
    glowEffect: 'shadow-[0_0_25px_rgba(236,72,153,0.2)]',
  }
};
