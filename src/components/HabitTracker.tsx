/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Plus, 
  Trash2, 
  Flame, 
  CheckCircle, 
  CalendarDays, 
  AlertCircle,
  TrendingUp,
  Zap
} from 'lucide-react';
import { Habit, HabitFrequency, AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';
import ModalDialog from './ModalDialog';

interface HabitTrackerProps {
  theme: AppTheme;
  habits: Habit[];
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
  onAwardXP: (amount: number, reason: string) => void;
}

// Utility to get past date strings in YYYY-MM-DD format
const getPastDateStr = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

// Returns day names for calendar headers (e.g., Mon, Tue)
const getDayLabel = (daysAgo: number): { name: string; dateStr: string; dayNum: number } => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    name: labels[d.getDay()],
    dateStr: d.toISOString().split('T')[0],
    dayNum: d.getDate()
  };
};

export default function HabitTracker({
  theme,
  habits,
  setHabits,
  onAwardXP
}: HabitTrackerProps) {
  const styles = THEME_MAP[theme];

  // Habit creation form
  const [showAddHabit, setShowAddHabit] = React.useState(false);
  const [habitName, setHabitName] = React.useState('');
  const [habitFreq, setHabitFreq] = React.useState<HabitFrequency>('daily');
  const [habitTarget, setHabitTarget] = React.useState(1);
  const [habitUnit, setHabitUnit] = React.useState('times');

  // Custom dialog state
  const [dialog, setDialog] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'info' | 'confirm' | 'warn' | 'success';
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Generate list of last 7 calendar days to display on each card
  const lastSevenDays = React.useMemo(() => {
    const list = [];
    for (let i = 6; i >= 0; i--) {
      list.push(getDayLabel(i));
    }
    return list;
  }, []);

  // Add Habit
  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;

    const newHabit: Habit = {
      id: 'h_' + Date.now(),
      name: habitName.trim(),
      frequency: habitFreq,
      target: habitTarget,
      unit: habitUnit.trim() || 'times',
      streak: 0,
      completions: [],
      createdAt: new Date().toISOString()
    };

    setHabits(prev => [...prev, newHabit]);
    setHabitName('');
    setHabitUnit('times');
    setHabitTarget(1);
    setShowAddHabit(false);
    onAwardXP(100, `Started habit: "${newHabit.name}"`);
  };

  // Delete Habit
  const handleDeleteHabit = (id: string) => {
    setDialog({
      isOpen: true,
      title: "Delete Habit?",
      message: "Are you sure you want to permanently delete this habit tracking system? Your streak and logs will be lost.",
      type: 'warn',
      confirmLabel: "Delete Habit",
      cancelLabel: "Cancel",
      onConfirm: () => {
        setHabits(prev => prev.filter(h => h.id !== id));
        setDialog(null);
      }
    });
  };

  // Toggle habit completion for a specific date
  const handleToggleCompletion = (habitId: string, dateStr: string) => {
    setHabits(prev => prev.map(habit => {
      if (habit.id === habitId) {
        const index = habit.completions.indexOf(dateStr);
        let updatedCompletions = [...habit.completions];
        
        if (index > -1) {
          // Remove completion
          updatedCompletions.splice(index, 1);
        } else {
          // Add completion
          updatedCompletions.push(dateStr);
          // Award XP
          onAwardXP(50, `Logged progress for habit: "${habit.name}"`);
        }

        // Recompute streak
        const streak = calculateActiveStreak(updatedCompletions);

        return {
          ...habit,
          completions: updatedCompletions,
          streak
        };
      }
      return habit;
    }));
  };

  // Helper algorithm to calculate streak from dates lists
  const calculateActiveStreak = (completions: string[]): number => {
    if (completions.length === 0) return 0;

    const uniqueSorted = [...new Set(completions)].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    let streak = 0;
    
    // Check if completed today or yesterday, otherwise streak is broken
    const todayStr = getPastDateStr(0);
    const yesterdayStr = getPastDateStr(1);

    if (uniqueSorted[0] !== todayStr && uniqueSorted[0] !== yesterdayStr) {
      return 0;
    }

    let currentCheck = new Date(uniqueSorted[0]);
    streak = 1;

    for (let i = 1; i < uniqueSorted.length; i++) {
      const nextDate = new Date(uniqueSorted[i]);
      const diffTime = Math.abs(currentCheck.getTime() - nextDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        streak++;
        currentCheck = nextDate;
      } else if (diffDays > 1) {
        break; // Streak broken
      }
    }

    return streak;
  };

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      <div className="flex items-center justify-between border-b border-neutral-500/10 pb-4">
        <div>
          <h2 className="font-bold tracking-tight text-lg">Habit Streaks Builder</h2>
          <p className="text-xs text-neutral-400">Establish discipline with sequential day goals. Tap daily nodes to log completions.</p>
        </div>
        
        <button
          id="btn-show-add-habit"
          onClick={() => setShowAddHabit(!showAddHabit)}
          className="p-2 bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Habit
        </button>
      </div>

      {/* Add Habit Accordion Form */}
      {showAddHabit && (
        <form onSubmit={handleAddHabit} className="p-5 rounded-2xl bg-black/15 border border-neutral-500/10 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Habit Goal</label>
              <input
                id="input-habit-name"
                type="text"
                required
                placeholder="e.g. Meditate daily"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Frequency</label>
              <select
                id="input-habit-freq"
                value={habitFreq}
                onChange={(e) => setHabitFreq(e.target.value as HabitFrequency)}
                className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none text-neutral-800 dark:text-neutral-300"
              >
                <option value="daily">📆 Every Single Day</option>
                <option value="weekly">📅 Weekly check-ins</option>
                <option value="monthly">🌙 Monthly goals</option>
              </select>
            </div>

            <div className="flex gap-2">
              <div className="w-1/2">
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Target</label>
                <input
                  id="input-habit-target"
                  type="number"
                  min="1"
                  required
                  value={habitTarget}
                  onChange={(e) => setHabitTarget(parseInt(e.target.value))}
                  className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none text-neutral-800 dark:text-white"
                />
              </div>
              <div className="w-1/2">
                <label className="text-xs font-mono font-bold text-neutral-400 block mb-1">Unit</label>
                <input
                  id="input-habit-unit"
                  type="text"
                  placeholder="e.g. pages, min"
                  value={habitUnit}
                  onChange={(e) => setHabitUnit(e.target.value)}
                  className="w-full p-2.5 bg-neutral-100 dark:bg-black/20 border border-neutral-200 dark:border-neutral-500/20 rounded-xl text-xs focus:outline-none text-neutral-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 justify-end pt-3 border-t border-neutral-500/5">
            <button
              id="btn-cancel-habit"
              type="button"
              onClick={() => setShowAddHabit(false)}
              className="px-4 py-2 hover:bg-neutral-500/10 text-xs text-neutral-400 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-submit-habit"
              type="submit"
              className="px-4 py-2 bg-indigo-500 text-white hover:bg-indigo-600 font-semibold text-xs rounded-xl cursor-pointer"
            >
              Save Habit
            </button>
          </div>
        </form>
      )}

      {/* Habit Lists Grid */}
      {habits.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-neutral-500/10 rounded-3xl">
          <CalendarDays className="w-10 h-10 text-neutral-500 mx-auto mb-3" />
          <p className="text-md font-bold text-neutral-400">No habit systems active.</p>
          <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">Set repeating routines (e.g. read, journal, code) and log them consecutively to compound focus.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {habits.map(habit => {
            const isCompletedToday = habit.completions.includes(getPastDateStr(0));
            const totalCompletions = habit.completions.length;

            return (
              <div 
                key={habit.id} 
                className={`p-5 rounded-2xl border ${styles.border} ${styles.cardBg} flex flex-col justify-between gap-4`}
              >
                {/* Header: title, frequency details, streak */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold tracking-wider text-indigo-600 dark:text-indigo-400 uppercase bg-indigo-500/5 px-2 py-0.5 rounded-md">
                      {habit.frequency}
                    </span>
                    <h3 className="font-bold text-md text-neutral-800 dark:text-neutral-100">{habit.name}</h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Goal: {habit.target} {habit.unit} per day • {totalCompletions} total records</p>
                  </div>

                  {/* Active Streak Counter */}
                  <div className="flex items-center gap-1 text-xs font-mono font-bold text-amber-600 dark:text-amber-500 bg-amber-500/5 px-2.5 py-1.5 rounded-xl border border-amber-500/15">
                    <Flame className="w-4 h-4 fill-current animate-pulse" />
                    <span>{habit.streak}d</span>
                  </div>
                </div>

                {/* Last 7 Days Completion Tracker Matrix */}
                <div className="bg-neutral-100/60 dark:bg-black/10 p-3.5 rounded-xl border border-neutral-200/80 dark:border-neutral-500/5">
                  <span className="text-[10px] font-mono font-bold text-neutral-500 block mb-2.5 uppercase tracking-wider">Weekly Nodes Tracker</span>
                  <div className="flex justify-between items-center">
                    {lastSevenDays.map(day => {
                      const isDone = habit.completions.includes(day.dateStr);
                      const isToday = day.dateStr === getPastDateStr(0);
                      
                      return (
                        <div key={day.dateStr} className="flex flex-col items-center gap-1.5">
                          <span className="text-[10px] text-neutral-500 font-mono">{day.name}</span>
                          <button
                            id={`btn-habit-node-${habit.id}-${day.dateStr}`}
                            onClick={() => handleToggleCompletion(habit.id, day.dateStr)}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-mono transition-all cursor-pointer ${
                              isDone 
                                ? 'bg-indigo-500 border-indigo-400 text-white font-bold shadow-xs' 
                                : isToday 
                                  ? 'border-indigo-500/40 hover:border-indigo-400 text-indigo-400' 
                                  : 'border-neutral-500/20 hover:border-neutral-400 text-neutral-400'
                            }`}
                            title={`Click to toggle completion for ${day.dateStr}`}
                          >
                            {isDone ? '✓' : day.dayNum}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Logging checkmark action & deletion */}
                <div className="flex items-center justify-between border-t border-neutral-500/5 pt-3">
                  <button
                    id={`btn-habit-log-today-${habit.id}`}
                    onClick={() => handleToggleCompletion(habit.id, getPastDateStr(0))}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isCompletedToday 
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                        : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-sm'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{isCompletedToday ? 'Finished Today' : 'Log Completion'}</span>
                  </button>

                  <button
                    id={`btn-delete-habit-${habit.id}`}
                    onClick={() => handleDeleteHabit(habit.id)}
                    className="p-2 rounded-xl border border-neutral-500/10 hover:border-red-500/25 text-neutral-500 hover:text-red-400 transition-all cursor-pointer"
                    title="Delete habit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {dialog && (
        <ModalDialog
          isOpen={dialog.isOpen}
          title={dialog.title}
          message={dialog.message}
          type={dialog.type}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          onConfirm={dialog.onConfirm}
          onCancel={() => setDialog(null)}
          theme={theme}
        />
      )}
    </div>
  );
}
