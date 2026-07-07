/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppState, Project, Task, Habit, FocusSession, Achievement, AppSettings, UserStats } from '../types';

// Helper to get formatted dates
const getPastDate = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Work & Coding',
    description: 'Core coding, software design, and workspace builds',
    color: '#6366f1', // Indigo
    icon: 'Code',
    status: 'active',
    createdAt: getPastDate(15),
  },
  {
    id: 'p2',
    name: 'University Studies',
    description: 'Advanced mathematics, research articles, and exam preps',
    color: '#f97316', // Orange
    icon: 'BookOpen',
    status: 'active',
    createdAt: getPastDate(10),
  },
  {
    id: 'p3',
    name: 'Personal Growth',
    description: 'Reading, workout routines, and mindful breathing',
    color: '#10b981', // Emerald
    icon: 'Leaf',
    status: 'active',
    createdAt: getPastDate(5),
  }
];

const INITIAL_TASKS: Task[] = [
  {
    id: 't1',
    name: 'Implement core Pomodoro timer logic',
    description: 'Ensure accurate 99.9% background-proof drift countdown engine.',
    priority: 'urgent',
    status: 'done',
    dueDate: getPastDate(0),
    projectId: 'p1',
    estimatedPomodoros: 2,
    actualPomodoros: 2,
    subtasks: [
      { id: 'ts1', name: 'Timer tick calculation', completed: true },
      { id: 'ts2', name: 'State machine definition', completed: true },
    ],
    createdAt: getPastDate(4),
  },
  {
    id: 't2',
    name: 'Develop procedural audio engine',
    description: 'Synthesize Rain, Ocean waves, and Forest sounds dynamically using Web Audio API.',
    priority: 'high',
    status: 'doing',
    dueDate: getPastDate(-1),
    projectId: 'p1',
    estimatedPomodoros: 3,
    actualPomodoros: 1,
    subtasks: [
      { id: 'ts3', name: 'White noise generation', completed: true },
      { id: 'ts4', name: 'LFO modulation for ocean waves', completed: true },
      { id: 'ts5', name: 'Bird synthesizer sweep chirps', completed: false },
    ],
    createdAt: getPastDate(3),
  },
  {
    id: 't3',
    name: 'Design Focus Score graphs',
    description: 'Integrate dynamic SVG charts showing hourly focus levels and trends.',
    priority: 'medium',
    status: 'todo',
    dueDate: getPastDate(-3),
    projectId: 'p1',
    estimatedPomodoros: 2,
    actualPomodoros: 0,
    subtasks: [
      { id: 'ts6', name: 'Render activity heatmap', completed: false },
      { id: 'ts7', name: 'Calculate daily score', completed: false },
    ],
    createdAt: getPastDate(2),
  },
  {
    id: 't4',
    name: 'Study Advanced Calculus Chapter 4',
    description: 'Read the section on multivariable limits and work through exercises 1-15.',
    priority: 'high',
    status: 'backlog',
    dueDate: getPastDate(-4),
    projectId: 'p2',
    estimatedPomodoros: 4,
    actualPomodoros: 0,
    subtasks: [],
    createdAt: getPastDate(5),
  },
  {
    id: 't5',
    name: 'Mindfulness breathing practice',
    description: 'Spend 15 minutes of silent seated meditation to re-energize mental clarity.',
    priority: 'low',
    status: 'done',
    dueDate: getPastDate(0),
    projectId: 'p3',
    estimatedPomodoros: 1,
    actualPomodoros: 1,
    subtasks: [],
    createdAt: getPastDate(1),
  }
];

const INITIAL_HABITS: Habit[] = [
  {
    id: 'h1',
    name: 'Daily Programming',
    frequency: 'daily',
    target: 45,
    unit: 'minutes',
    streak: 5,
    completions: [getPastDate(4), getPastDate(3), getPastDate(2), getPastDate(1), getPastDate(0)],
    createdAt: getPastDate(10),
  },
  {
    id: 'h2',
    name: 'Read Literature',
    frequency: 'daily',
    target: 10,
    unit: 'pages',
    streak: 3,
    completions: [getPastDate(2), getPastDate(1), getPastDate(0)],
    createdAt: getPastDate(6),
  },
  {
    id: 'h3',
    name: 'Hydrate 8 Glasses',
    frequency: 'daily',
    target: 8,
    unit: 'glasses',
    streak: 1,
    completions: [getPastDate(0)],
    createdAt: getPastDate(12),
  }
];

const INITIAL_SESSIONS: FocusSession[] = [
  {
    id: 's1',
    type: 'pomodoro',
    startedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 4 + 1500000).toISOString(),
    durationSeconds: 1500,
    taskId: 't1',
    projectId: 'p1',
    abandoned: false,
  },
  {
    id: 's2',
    type: 'pomodoro',
    startedAt: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 2.5 + 1500000).toISOString(),
    durationSeconds: 1500,
    taskId: 't1',
    projectId: 'p1',
    abandoned: false,
  },
  {
    id: 's3',
    type: 'pomodoro',
    startedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 1 + 900000).toISOString(),
    durationSeconds: 900,
    taskId: 't5',
    projectId: 'p3',
    abandoned: false,
  }
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_first_steps',
    title: 'First Steps',
    description: 'Complete your first Pomodoro focus session.',
    unlocked: true,
    unlockedAt: getPastDate(1),
    category: 'focus',
    iconName: 'Award',
    xpReward: 150,
    progressCurrent: 1,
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
    progressCurrent: 75,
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
    progressCurrent: 2,
    progressTarget: 3,
  },
  {
    id: 'ach_habit_devotee',
    title: 'Habit Devotee',
    description: 'Log 5 completions on any habit.',
    unlocked: true,
    unlockedAt: getPastDate(0),
    category: 'habits',
    iconName: 'CalendarCheck',
    xpReward: 200,
    progressCurrent: 5,
    progressTarget: 5,
  },
  {
    id: 'ach_streak_lord',
    title: 'Streak Builder',
    description: 'Log an active habit streak of 5 days.',
    unlocked: true,
    unlockedAt: getPastDate(0),
    category: 'streaks',
    iconName: 'Zap',
    xpReward: 300,
    progressCurrent: 5,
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
    progressCurrent: 3,
    progressTarget: 10,
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  pomodoroMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  activeTheme: 'dark',
  volumeMaster: 80,
  volumeRain: 0,
  volumeForest: 0,
  volumeWaves: 0,
  volumeNoise: 0,
  soundEnabled: true,
  activeSoundPreset: 'digital',
  soundVolume: 50,
};

const DEFAULT_STATS: UserStats = {
  xp: 1150,
  level: 2,
  streakDays: 5,
  lastActiveDate: getPastDate(0),
  totalMinutes: 75,
  completedPomodoros: 3,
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
        settings: parsed.settings || DEFAULT_SETTINGS,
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
