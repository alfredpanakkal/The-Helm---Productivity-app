/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BarChart3, CalendarDays, Clock3, Target, Zap } from 'lucide-react';
import { FocusSession, Habit, Task, AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface AnalyticsViewProps {
  theme: AppTheme;
  sessions: FocusSession[];
  tasks: Task[];
  habits: Habit[];
}

interface DailyFocus {
  date: string;
  label: string;
  minutes: number;
}

interface HeatmapDay {
  date: string;
  minutes: number;
  tier: number;
}

const getLocalDateKey = (value: string | Date): string | null => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getPastDateString = (daysAgo: number): string => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return getLocalDateKey(date) ?? '';
};

const formatHour = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${String(displayHour).padStart(2, '0')}:00 ${period}`;
};

export default function AnalyticsView({ theme, sessions, tasks, habits }: AnalyticsViewProps) {
  const styles = THEME_MAP[theme];

  // Only completed Pomodoro focus sessions contribute to focus-time analytics.
  const completedFocusSessions = React.useMemo(
    () => sessions.filter(session =>
      session.type === 'pomodoro' &&
      !session.abandoned &&
      Number.isFinite(session.durationSeconds) &&
      session.durationSeconds > 0 &&
      !Number.isNaN(Date.parse(session.startedAt))
    ),
    [sessions]
  );

  const totalFocusSeconds = React.useMemo(
    () => completedFocusSessions.reduce((total, session) => total + session.durationSeconds, 0),
    [completedFocusSessions]
  );

  const totalMinutes = Math.round(totalFocusSeconds / 60);
  const averageSessionMinutes = completedFocusSessions.length > 0
    ? Math.round(totalFocusSeconds / completedFocusSessions.length / 60)
    : null;

  // Aggregate once by the user's local calendar date; charts share this source.
  const dailyFocusSeconds = React.useMemo(() => {
    const totals = new Map<string, number>();

    completedFocusSessions.forEach(session => {
      const dateKey = getLocalDateKey(session.startedAt);
      if (!dateKey) return;
      totals.set(dateKey, (totals.get(dateKey) ?? 0) + session.durationSeconds);
    });

    return totals;
  }, [completedFocusSessions]);

  const last7DaysTrend = React.useMemo<DailyFocus[]>(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = getPastDateString(6 - index);
      const label = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
      return {
        date,
        label,
        minutes: Math.round((dailyFocusSeconds.get(date) ?? 0) / 60)
      };
    });
  }, [dailyFocusSeconds]);

  const heatmapData = React.useMemo<HeatmapDay[]>(() => {
    return Array.from({ length: 28 }, (_, index) => {
      const date = getPastDateString(27 - index);
      const minutes = Math.round((dailyFocusSeconds.get(date) ?? 0) / 60);
      const tier = minutes === 0 ? 0
        : minutes <= 25 ? 1
        : minutes <= 50 ? 2
        : minutes <= 100 ? 3
        : 4;

      return { date, minutes, tier };
    });
  }, [dailyFocusSeconds]);

  const weeklyFocusMinutes = last7DaysTrend.reduce((total, day) => total + day.minutes, 0);
  const activeFocusDays = last7DaysTrend.filter(day => day.minutes > 0).length;
  const maxTrendMinutes = Math.max(30, ...last7DaysTrend.map(day => day.minutes));
  const hasWeeklyActivity = weeklyFocusMinutes > 0;
  const hasFourWeekActivity = heatmapData.some(day => day.minutes > 0);

  // A descriptive start-time pattern is shown only with a useful sample:
  // at least five completed sessions across at least three separate days.
  const focusStartWindow = React.useMemo(() => {
    const earliestDate = getPastDateString(27);
    const recentSessions = completedFocusSessions.filter(session => {
      const dateKey = getLocalDateKey(session.startedAt);
      return dateKey !== null && dateKey >= earliestDate;
    });
    const distinctDays = new Set(
      recentSessions.map(session => getLocalDateKey(session.startedAt)).filter(Boolean)
    );

    if (recentSessions.length < 5 || distinctDays.size < 3) return null;

    const hourlyCounts = Array.from({ length: 24 }, () => 0);
    recentSessions.forEach(session => {
      const hour = new Date(session.startedAt).getHours();
      hourlyCounts[hour] += 1;
    });

    let startHour = 0;
    let peakCount = 0;
    for (let hour = 0; hour < 24; hour += 1) {
      const count = hourlyCounts[hour] +
        hourlyCounts[(hour + 1) % 24] +
        hourlyCounts[(hour + 2) % 24];

      if (count > peakCount) {
        peakCount = count;
        startHour = hour;
      }
    }

    return {
      start: formatHour(startHour),
      end: formatHour((startHour + 3) % 24),
      count: peakCount,
      days: distinctDays.size
    };
  }, [completedFocusSessions]);

  const completedTasks = tasks.filter(task => task.status === 'done').length;
  const tasksBelowEstimate = tasks.filter(task =>
    task.status === 'done' &&
    task.estimatedPomodoros > 0 &&
    task.actualPomodoros < task.estimatedPomodoros
  ).length;

  const insights = [
    {
      title: 'Last seven days',
      text: hasWeeklyActivity
        ? `You recorded ${weeklyFocusMinutes} focus minutes across ${activeFocusDays} of the last seven days.`
        : 'No completed focus sessions were recorded in the past seven days.'
    },
    {
      title: 'Most common start window',
      text: focusStartWindow
        ? `${focusStartWindow.count} completed sessions started between ${focusStartWindow.start} and ${focusStartWindow.end} across the past four weeks.`
        : 'A start-time pattern will appear after at least five completed focus sessions across three different days in the past four weeks.'
    },
    ...(completedTasks > 0 ? [{
      title: 'Tasks completed',
      text: `You have marked ${completedTasks} tasks as done.`
    }] : []),
    ...(tasksBelowEstimate > 0 ? [{
      title: 'Task estimates',
      text: `${tasksBelowEstimate} completed tasks used fewer focus sessions than estimated. Review those estimates if the difference is useful.`
    }] : [])
  ];

  const chartPoints = last7DaysTrend.map((day, index) => {
    const x = (index / 6) * 480 + 10;
    const y = 160 - (day.minutes / maxTrendMinutes) * 120;
    return { x, y, ...day };
  });
  const areaPath = `M ${chartPoints[0].x} 160 ` +
    chartPoints.map(point => `L ${point.x} ${point.y}`).join(' ') +
    ` L ${chartPoints[chartPoints.length - 1].x} 160 Z`;
  const linePath = chartPoints
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ');

  const tierClasses = [
    'bg-neutral-200 dark:bg-neutral-800',
    'bg-blue-100 dark:bg-blue-950',
    'bg-blue-200 dark:bg-blue-900',
    'bg-blue-400 dark:bg-blue-700',
    'bg-blue-700 dark:bg-blue-500'
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 pb-24 md:pb-6">
      <section className="lg:col-span-5 space-y-4" aria-labelledby="analytics-overview-title">
        <div>
          <h2 id="analytics-overview-title" className="text-xl font-semibold tracking-tight">Focus overview</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Totals are calculated from completed Pomodoro sessions.</p>
        </div>

        <div id="analytics-grid-metrics" className="grid grid-cols-2 gap-3">
          <article className={`tactile-card p-4 flex items-center gap-3 ${styles.cardBg}`}>
            <Clock3 className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-xs text-[var(--text-secondary)] block">Focus time</span>
              <span className="text-lg font-semibold text-[var(--text-primary)] block tabular-nums">{totalMinutes} min</span>
            </div>
          </article>

          <article className={`tactile-card p-4 flex items-center gap-3 ${styles.cardBg}`}>
            <Zap className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-xs text-[var(--text-secondary)] block">Completed sessions</span>
              <span className="text-lg font-semibold text-[var(--text-primary)] block tabular-nums">{completedFocusSessions.length}</span>
            </div>
          </article>

          <article className={`tactile-card p-4 flex items-center gap-3 ${styles.cardBg}`}>
            <Target className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-xs text-[var(--text-secondary)] block">Average session</span>
              <span className="text-lg font-semibold text-[var(--text-primary)] block tabular-nums">
                {averageSessionMinutes === null ? '—' : `${averageSessionMinutes} min`}
              </span>
            </div>
          </article>

          <article className={`tactile-card p-4 flex items-center gap-3 ${styles.cardBg}`}>
            <CalendarDays className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="text-xs text-[var(--text-secondary)] block">Habits tracked</span>
              <span className="text-lg font-semibold text-[var(--text-primary)] block tabular-nums">{habits.length}</span>
            </div>
          </article>
        </div>

        <div className={`tactile-card p-5 ${styles.cardBg}`}>
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
            <h3 className="font-semibold text-sm">How to read these numbers</h3>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Breaks, abandoned sessions and invalid durations are excluded from focus totals. An average is shown only after a completed focus session exists.
          </p>
        </div>
      </section>

      <section className="lg:col-span-7 space-y-5" aria-label="Focus activity details">
        <div id="focus-trend-panel" className={`tactile-card p-5 sm:p-6 ${styles.cardBg}`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-semibold text-base">Weekly focus minutes</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Completed Pomodoro sessions · past seven days</p>
            </div>
            <span className="text-sm font-mono tabular-nums text-[var(--text-secondary)]">{weeklyFocusMinutes} min</span>
          </div>

          {hasWeeklyActivity ? (
            <div className="w-full h-48 relative select-none">
              <svg viewBox="0 0 500 180" className="w-full h-full" role="img" aria-label="Line chart showing daily completed focus minutes for the past seven days">
                <line x1="0" y1="30" x2="500" y2="30" className="stroke-neutral-200 dark:stroke-neutral-700" strokeWidth="1" />
                <line x1="0" y1="80" x2="500" y2="80" className="stroke-neutral-200 dark:stroke-neutral-700" strokeWidth="1" />
                <line x1="0" y1="130" x2="500" y2="130" className="stroke-neutral-200 dark:stroke-neutral-700" strokeWidth="1" />
                <line x1="0" y1="160" x2="500" y2="160" className="stroke-neutral-300 dark:stroke-neutral-600" strokeWidth="1" />
                <path d={areaPath} className="fill-blue-500/10" />
                <path d={linePath} className="stroke-blue-700 dark:stroke-blue-400 fill-none" strokeWidth="2.5" strokeLinecap="round" />
                {chartPoints.map(point => (
                  <g key={point.date}>
                    <circle cx={point.x} cy={point.y} r="4" className="fill-blue-700 dark:fill-blue-400" />
                    {point.minutes > 0 && (
                      <text x={point.x} y={point.y - 10} textAnchor="middle" className="fill-[var(--text-primary)] font-mono text-[9px]">
                        {point.minutes}m
                      </text>
                    )}
                    <text x={point.x} y="176" textAnchor="middle" className="fill-neutral-500 font-mono text-[9px]">
                      {point.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <div className="min-h-40 flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm font-medium text-[var(--text-primary)]">No focus sessions this week</p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">Complete a Pomodoro session to add activity to this chart.</p>
            </div>
          )}
        </div>

        <div id="activity-heatmap-panel" className={`tactile-card p-5 sm:p-6 ${styles.cardBg}`}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-semibold text-base">Four-week activity</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1">Daily completed focus minutes</p>
            </div>
            <span className="text-sm font-mono text-[var(--text-secondary)]">28 days</span>
          </div>

          {hasFourWeekActivity ? (
            <>
              <div className="flex justify-center py-2">
                <div className="grid grid-flow-col grid-rows-7 gap-2" role="group" aria-label="Daily focus activity for the past 28 days">
                  {heatmapData.map(day => (
                    <div
                      key={day.date}
                      className={`w-5 h-5 rounded-sm ${tierClasses[day.tier]}`}
                      title={`${day.date}: ${day.minutes} focus minutes`}
                      aria-label={`${day.date}: ${day.minutes} focus minutes`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-[var(--text-secondary)]">
                <span>Less</span>
                {tierClasses.map((tierClass, index) => (
                  <span key={index} className={`w-3 h-3 rounded-sm ${tierClass}`} aria-hidden="true" />
                ))}
                <span>More</span>
              </div>
            </>
          ) : (
            <div className="min-h-32 flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm font-medium text-[var(--text-primary)]">No activity in the past four weeks</p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">Your daily history will appear here after completed focus sessions.</p>
            </div>
          )}
        </div>

        <div id="smart-insights-panel" className={`tactile-card p-5 sm:p-6 ${styles.cardBg}`}>
          <h3 className="font-semibold text-base mb-4">Activity notes</h3>
          <div className="space-y-4">
            {insights.map(insight => (
              <div key={insight.title} className="border-l-2 border-[var(--accent-primary)] pl-3">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">{insight.title}</h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] mt-1">{insight.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
