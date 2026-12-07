/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'backlog' | 'todo' | 'doing' | 'review' | 'done';
export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';
export type HabitFrequency = 'daily' | 'weekly' | 'monthly';
export type ProjectStatus = 'active' | 'archived' | 'completed';
export type AppTheme = 'slate' | 'emerald' | 'indigo' | 'sand' | 'dark' | 'light' | 'amoled';
export type ThemePreference = AppTheme | 'system';
export type FontSelection = 'geist' | 'plus-jakarta' | 'inter' | 'system' | 'playfair' | 'mono';

export interface Subtask {
  id: string;
  name: string;
  completed: boolean;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;
  projectId: string;
  estimatedPomodoros: number;
  actualPomodoros: number;
  subtasks: Subtask[];
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string; // Hex color
  icon: string;  // Lucide icon name
  status: ProjectStatus;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  frequency: HabitFrequency;
  target: number; // e.g., 3 (times/pages/minutes)
  unit: string;   // e.g., "times", "minutes", "pages"
  streak: number;
  completions: string[]; // List of YYYY-MM-DD
  createdAt: string;
}

export interface FocusSession {
  id: string;
  type: 'pomodoro' | 'shortBreak' | 'longBreak';
  startedAt: string; // ISO string
  completedAt: string; // ISO string
  durationSeconds: number;
  taskId: string | null;
  projectId: string | null;
  abandoned: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'focus' | 'tasks' | 'habits' | 'streaks';
  iconName: string;
  xpReward: number;
  progressCurrent: number;
  progressTarget: number;
}

export interface AppSettings {
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak?: number;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  activeTheme: ThemePreference;
  activeFont?: FontSelection;
  volumeMaster: number; // 0 to 100
  volumeRain: number; // 0 to 100
  volumeForest: number; // 0 to 100
  volumeWaves: number; // 0 to 100
  volumeNoise: number; // 0 to 100
  soundEnabled: boolean;
  activeSoundPreset: 'bell' | 'digital' | 'analog' | 'none';
  soundVolume: number;
  hiddenTabs?: string[];
}

export interface UserStats {
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  totalMinutes: number;
  completedPomodoros: number;
}

export interface AppState {
  projects: Project[];
  tasks: Task[];
  habits: Habit[];
  sessions: FocusSession[];
  achievements: Achievement[];
  settings: AppSettings;
  stats: UserStats;
}
