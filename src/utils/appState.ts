/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppState, Project, Task, Habit, FocusSession, Achievement, AppSettings, UserStats } from '../types';
import { normalizeThemePreference } from './themeUtils';

// Helper to get formatted dates
const getPastDate = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const INITIAL_PROJECTS: Project[] = [];

export const INITIAL_TASKS: Task[] = [];

export const INITIAL_HABITS: Habit[] = [];

export const INITIAL_SESSIONS: FocusSession[] = [];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_first_steps',
    title: 'First Steps',
    description: 'Complete your first Pomodoro focus session.',
    unlocked: false,
    category: 'focus',
    iconName: 'Award',
    xpReward: 150,
    progressCurrent: 0,
    progressTarget: 1,
  },
  {
    id: 'ach_deep_diver',
    title: 'Deep Diver',
    description: 'Focus for a total of 150 minutes (2.5 hours).',
    unlocked: false,
    category: 'focus',
    iconName: 'Timer',
    xpReward: 250,
    progressCurrent: 0,
    progressTarget: 150,
  },
  {
    id: 'ach_task_crusher',
    title: 'Task Crusher',
    description: 'Move 3 tasks to Completed on the Kanban board.',
    unlocked: false,
    category: 'tasks',
    iconName: 'CheckCircle2',
    xpReward: 200,
    progressCurrent: 0,
    progressTarget: 3,
  },
  {
    id: 'ach_habit_devotee',
    title: 'Habit Devotee',
    description: 'Log 5 completions on any habit.',
    unlocked: false,
    category: 'habits',
    iconName: 'CalendarCheck',
    xpReward: 200,
    progressCurrent: 0,
    progressTarget: 5,
  },
  {
    id: 'ach_streak_lord',
    title: 'Streak Builder',
    description: 'Log an active habit streak of 5 days.',
    unlocked: false,
    category: 'streaks',
    iconName: 'Zap',
    xpReward: 300,
    progressCurrent: 0,
    progressTarget: 5,
  },
  {
    id: 'ach_pomodoro_master',
    title: 'Time Lord',
    description: 'Complete 10 total Pomodoro sessions.',
    unlocked: false,
    category: 'focus',
    iconName: 'Flame',
    xpReward: 500,
    progressCurrent: 0,
    progressTarget: 10,
  }
];

export const DEFAULT_SETTINGS: AppSettings = {
  pomodoroMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  roundsBeforeLongBreak: 4,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  activeTheme: 'system',
  activeFont: 'inter',
  volumeMaster: 80,
  volumeRain: 0,
  volumeForest: 0,
  volumeWaves: 0,
  volumeNoise: 0,
  soundEnabled: true,
  activeSoundPreset: 'digital',
  soundVolume: 50,
  hiddenTabs: [],
};

export const DEFAULT_STATS: UserStats = {
  xp: 0,
  level: 1,
  streakDays: 0,
  lastActiveDate: getPastDate(0),
  totalMinutes: 0,
  completedPomodoros: 0,
};

export const getCleanState = (): AppState => {
  return {
    projects: INITIAL_PROJECTS,
    tasks: INITIAL_TASKS,
    habits: INITIAL_HABITS,
    sessions: INITIAL_SESSIONS,
    achievements: INITIAL_ACHIEVEMENTS.map(ach => ({ ...ach, unlocked: false, progressCurrent: 0 })),
    settings: DEFAULT_SETTINGS,
    stats: DEFAULT_STATS,
  };
};

const LOCAL_STORAGE_KEY = 'pomodoro_pro_state_v1';

export const loadState = (): AppState => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Ensure all fields exist
      return {
        projects: parsed.projects || INITIAL_PROJECTS,
        tasks: parsed.tasks || INITIAL_TASKS,
        habits: parsed.habits || INITIAL_HABITS,
        sessions: parsed.sessions || INITIAL_SESSIONS,
        achievements: parsed.achievements || INITIAL_ACHIEVEMENTS,
        settings: {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings || {}),
          activeTheme: normalizeThemePreference(parsed.settings?.activeTheme),
          activeFont: 'inter',
        },
        stats: parsed.stats || DEFAULT_STATS,
      };
    }
  } catch (e) {
    console.error('Failed to load Pomodoro Pro state, resetting to default', e);
  }
  return {
    projects: INITIAL_PROJECTS,
    tasks: INITIAL_TASKS,
    habits: INITIAL_HABITS,
    sessions: INITIAL_SESSIONS,
    achievements: INITIAL_ACHIEVEMENTS,
    settings: DEFAULT_SETTINGS,
    stats: DEFAULT_STATS,
  };
};

export const saveState = (state: AppState) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage', e);
  }
};
