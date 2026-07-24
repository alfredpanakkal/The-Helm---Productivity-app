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
  Info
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
  const styles = THEME_MAP[theme];

  const menuItems = [
    { id: 'timer', label: 'Timer', icon: Timer },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'achievements', label: 'Awards', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About', icon: Info },
  ];

  if (isAdmin) {
    menuItems.push({ id: 'admin', label: 'Admin', icon: ShieldCheck });
  }

  // Progress to next level
  const xpNeeded = level * 1000;
  const xpProgressPercent = Math.min(100, Math.floor((xp / xpNeeded) * 100));

  return (
    <>
      {/* Floating Bottom Dock Navigation (All Screens) */}
      <nav 
        id="bottom-dock-nav"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm md:w-auto md:max-w-none md:gap-4 md:px-6 z-50 h-16 rounded-3xl border flex items-center justify-around px-2 shadow-2xl backdrop-blur-xl transition-colors ${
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
              className={`relative flex items-center justify-center gap-2 px-3 md:px-5 h-12 rounded-2xl transition-all duration-300 ${
                isActive ? activeColor : inactiveColor
              }`}
            >
              <Icon className="w-[22px] h-[22px] shrink-0" strokeWidth={isActive ? 2.5 : 2} />
              
              <span className={`hidden md:block text-sm font-semibold tracking-wide ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                {item.label}
              </span>

              {/* Active Indicator Dot */}
              {isActive && (
                <div className={`absolute bottom-1.5 md:-bottom-1.5 w-1 h-1 md:w-8 md:h-1 rounded-full ${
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
