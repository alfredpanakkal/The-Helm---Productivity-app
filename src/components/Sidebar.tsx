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
import { Button } from './ui/button';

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

const menuItems = [
  { id: 'timer', label: 'Timer', icon: Timer },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'achievements', label: 'Awards', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'about', label: 'About', icon: Info },
];

export default function Sidebar({
  currentTab,
  setCurrentTab,
  isAdmin,
  hiddenTabs = []
}: SidebarProps) {
  const visibleItems = menuItems.filter(item => !hiddenTabs.includes(item.id) || item.id === 'settings');
  const desktopItems = isAdmin
    ? [...visibleItems, { id: 'admin', label: 'Admin', icon: ShieldCheck }]
    : visibleItems;

  return (
    <>
      <nav aria-label="Primary navigation" className="hidden min-w-0 items-center gap-1 md:flex">
        {desktopItems.map(item => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          return (
            <Button
              key={item.id}
              id={`desktop-tab-${item.id}`}
              variant={active ? 'secondary' : 'ghost'}
              size="sm"
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              onClick={() => setCurrentTab(item.id)}
              className={`min-h-11 gap-2 whitespace-nowrap rounded-md px-2.5 text-xs ${active ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{item.label}</span>
            </Button>
          );
        })}
      </nav>

      <nav
        id="bottom-dock-nav"
        aria-label="Mobile navigation"
        className="actionbar fixed bottom-3 left-1/2 z-50 flex w-[calc(100%-16px)] max-w-[420px] -translate-x-1/2 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--nav-bg)] p-1 md:hidden"
      >
        <div className="flex w-full items-center justify-between gap-0">
          {visibleItems.map(item => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <Button
                key={item.id}
                id={`mobile-tab-${item.id}`}
                variant="ghost"
                size="icon"
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => setCurrentTab(item.id)}
                className={`min-w-0 flex-1 rounded-md ${active ? 'bg-[var(--accent-light-bg)] text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </Button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
