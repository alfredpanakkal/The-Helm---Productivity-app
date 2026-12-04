/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Timer, 
  FolderKanban, 
  BarChart3, 
  Award, 
  Settings,
  ShieldCheck,
  Info
} from 'lucide-react';
import { AppTheme } from '../types';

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
  hiddenTabs?: string[];
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  isAdmin,
  hiddenTabs = []
}: SidebarProps) {
  let menuItems = [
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

  menuItems = menuItems.filter(item => !hiddenTabs.includes(item.id) || item.id === 'settings');

  return (
    <nav
      id="bottom-dock-nav"
      aria-label="Primary navigation"
      className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-50 px-2 sm:px-4 py-1 flex items-center justify-center md:relative md:inset-auto md:bottom-auto md:left-auto md:top-auto md:translate-x-0 md:z-20 md:h-full md:w-60 md:shrink-0 md:items-start md:justify-start md:border-r md:border-[var(--card-border)] md:bg-[var(--app-bg)] md:px-4 md:py-6"
    >
      <div className="flex items-center gap-1 sm:gap-2 tactile-nav px-2.5 py-1.5 sm:px-3.5 sm:py-2 md:w-full md:flex-col md:items-stretch md:gap-1 md:border-0 md:bg-transparent md:p-0">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          
          return (
            <button
              id={`mobile-tab-${item.id}`}
              key={item.id}
              type="button"
              aria-label={item.label}
              title={item.label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setCurrentTab(item.id)}
              className={`flex min-h-[44px] min-w-[44px] justify-center items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs font-semibold transition-all cursor-pointer md:w-full md:min-w-0 md:justify-start md:rounded-lg md:px-3 md:py-2.5 md:text-sm ${
                isActive 
                  ? 'bg-[var(--helm-light-green)] text-[var(--accent-primary)] font-bold border border-[var(--card-border)] shadow-sm' 
                  : 'tactile-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={isActive ? 2.5 : 2} />
              <span className="hidden md:inline text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

