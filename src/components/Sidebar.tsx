/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Timer, 
  FolderKanban, 
  Columns4, 
  CalendarDays, 
  BarChart3, 
  Award, 
  Settings,
  ChevronLeft,
  ChevronRight,
  User,
  Zap,
  ShieldCheck,
  CloudLightning,
  LogIn,
  LogOut,
  Info,
  Ship
} from 'lucide-react';
import { AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  theme: AppTheme;
  xp: number;
  level: number;
  streak: number;
  currentUser: any;
  onAuthClick: () => void;
  isAdmin: boolean;
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  theme,
  xp,
  level,
  streak,
  currentUser,
  onAuthClick,
  isAdmin
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const styles = THEME_MAP[theme];

  const menuItems = [
    { id: 'timer', label: 'Timer & Music', icon: Timer },
    { id: 'projects', label: 'Projects & Tasks', icon: FolderKanban },
    { id: 'analytics', label: 'Analytics Insights', icon: BarChart3 },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About', icon: Info },
  ];

  if (isAdmin) {
    menuItems.push({ id: 'admin', label: '👑 Team Admin', icon: ShieldCheck });
  }

  // Progress to next level
  const xpNeeded = level * 1000;
  const xpProgressPercent = Math.min(100, Math.floor((xp / xpNeeded) * 100));

  return (
    <>
      {/* Desktop Sidebar (hidden on small screens) */}
      <aside 
        id="desktop-sidebar"
        className={`hidden md:flex flex-col h-screen shrink-0 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        } ${styles.sidebarBg}`}
      >
        {/* Brand Header */}
        <div className={`p-5 flex items-center justify-between border-b ${styles.border}`}>
          {!isCollapsed && (
            <div className="flex items-center gap-2.5">
              <Ship className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" strokeWidth={2} />
              <div className="flex items-center gap-2">
                <h1 className="font-bold tracking-tight text-xl text-neutral-900 dark:text-white font-serif">Helm</h1>
                <span className="text-[9px] px-1.5 py-0.5 rounded border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-mono tracking-widest uppercase">Pomodoro</span>
              </div>
            </div>
          )}
          {isCollapsed && (
            <div className="mx-auto">
              <Ship className="w-6 h-6 text-indigo-600 dark:text-indigo-400" strokeWidth={2} />
            </div>
          )}
          <button 
            id="sidebar-toggle-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-1.5 rounded-lg border ${styles.border} hover:bg-neutral-500/10 transition-colors hidden md:block`}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Level & XP widget */}
        {!isCollapsed ? (
          <div className={`m-4 p-4 rounded-xl border ${styles.border} bg-slate-50 dark:bg-black/10`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0">
                  {level}
                </div>
                <div>
                  <div className="text-xs font-semibold">Level {level} Focus</div>
                  <div className="text-[10px] opacity-75 font-mono tabular-nums">{xp} / {xpNeeded} XP</div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-amber-600 dark:text-amber-500 text-xs font-bold font-mono tabular-nums">
                <Zap className="w-3.5 h-3.5 fill-current" />
                {streak}d
              </div>
            </div>
            <div className="w-full bg-slate-200 dark:bg-neutral-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-indigo-600 dark:bg-indigo-500 h-full transition-all duration-500" 
                style={{ width: `${xpProgressPercent}%` }}
              ></div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-4 border-b border-neutral-500/10">
            <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-sm">
              {level}
            </div>
            <span className="text-[10px] font-mono text-amber-500 font-bold">{streak}d</span>
          </div>
        )}

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                id={`sidebar-tab-${item.id}`}
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                style={item.id === 'timer' ? { fontSize: '13px' } : undefined}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? `${styles.accent} ${styles.glowEffect}` 
                    : theme === 'dark'
                      ? 'hover:bg-neutral-500/10 text-[#858585]'
                      : `hover:bg-slate-100 dark:hover:bg-neutral-500/10 ${styles.textSecondary}`
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'opacity-80'}`} />
                {!isCollapsed && (
                  <span className="text-sm font-medium tracking-wide truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className={`p-4 border-t ${styles.border} text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-neutral-500/5 transition-colors`} onClick={onAuthClick}>
          {!isCollapsed ? (
            currentUser ? (
              <div className="space-y-1.5 text-left">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
                  <CloudLightning className="w-3.5 h-3.5" />
                  <span>Sync Connected</span>
                </div>
                <div className="text-xs font-semibold text-slate-800 dark:text-neutral-300 truncate font-mono">{currentUser.email}</div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-xs font-mono text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold">
                <LogIn className="w-3.5 h-3.5" />
                <span>Sync with Cloud</span>
              </div>
            )
          ) : (
            <div className="flex justify-center">
              {currentUser ? (
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              ) : (
                <LogIn className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation (hidden on desktop) */}
      <nav 
        id="mobile-bottom-nav"
        className={`md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm z-50 h-16 rounded-3xl border flex items-center justify-around px-2 shadow-2xl backdrop-blur-xl transition-colors ${
          theme === 'dark' 
            ? 'bg-[#15151a]/90 border-[#252a3d]' 
            : theme === 'amoled'
              ? 'bg-black/90 border-neutral-900'
              : 'bg-white/90 border-neutral-200'
        }`}
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          
          const activeColor = theme === 'dark' || theme === 'amoled' ? 'text-white' : 'text-indigo-600';
          const inactiveColor = theme === 'dark' || theme === 'amoled' ? 'text-neutral-500 hover:text-neutral-300' : 'text-neutral-400 hover:text-neutral-600';
          
          return (
            <button
              id={`mobile-tab-${item.id}`}
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              title={item.label}
              className={`relative flex items-center justify-center w-12 h-12 rounded-2xl transition-all duration-300 ${
                isActive ? activeColor : inactiveColor
              }`}
            >
              <Icon className="w-[22px] h-[22px]" strokeWidth={isActive ? 2.5 : 2} />
              
              {/* Active Indicator Dot */}
              {isActive && (
                <div className={`absolute bottom-1.5 w-1 h-1 rounded-full ${
                  theme === 'dark' || theme === 'amoled' ? 'bg-white' : 'bg-indigo-600'
                }`} />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
