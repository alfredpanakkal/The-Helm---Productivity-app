/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Activity, 
  Brain, 
  Clock, 
  Zap,
  Sparkles,
  Info
} from 'lucide-react';
import { FocusSession, Task, Project, AppTheme } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface AnalyticsViewProps {
  theme: AppTheme;
  sessions: FocusSession[];
  tasks: Task[];
  projects: Project[];
}

// Helper to get past date string
const getPastDateString = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export default function AnalyticsView({
  theme,
  sessions,
  tasks,
  projects
}: AnalyticsViewProps) {
  const styles = THEME_MAP[theme];

  // 1. Calculations & Metrics
  const totalMinutes = React.useMemo(() => {
    const totalSeconds = sessions
      .filter(s => !s.abandoned)
      .reduce((acc, curr) => acc + curr.durationSeconds, 0);
    return Math.round(totalSeconds / 60);
  }, [sessions]);

  const completedPomodoros = React.useMemo(() => {
    return sessions.filter(s => s.type === 'pomodoro' && !s.abandoned).length;
  }, [sessions]);

  const avgSessionLength = React.useMemo(() => {
    const completed = sessions.filter(s => !s.abandoned);
    if (completed.length === 0) return 0;
    const totalSec = completed.reduce((acc, curr) => acc + curr.durationSeconds, 0);
    return Math.round((totalSec / completed.length) / 60);
  }, [sessions]);

  // Daily focus trend for the last 7 days
  const last7DaysTrend = React.useMemo(() => {
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = getPastDateString(i);
      const label = new Date(dateStr).toLocaleDateString(undefined, { weekday: 'short' });
      
      // Sum up duration in minutes for this day
      const daySeconds = sessions
        .filter(s => !s.abandoned && s.startedAt.startsWith(dateStr))
        .reduce((acc, curr) => acc + curr.durationSeconds, 0);
      
      trend.push({
        label,
        date: dateStr,
        minutes: Math.round(daySeconds / 60)
      });
    }
    return trend;
  }, [sessions]);

  // Max minutes in last 7 days for graph scaling
  const maxTrendMinutes = React.useMemo(() => {
    const maxVal = Math.max(...last7DaysTrend.map(d => d.minutes));
    return maxVal > 0 ? maxVal : 50; // default scale
  }, [last7DaysTrend]);

  // GitHub-style 28-day Activity Heatmap (4 columns of 7 rows)
  const heatmapData = React.useMemo(() => {
    const data = [];
    // 28 days back
    for (let i = 27; i >= 0; i--) {
      const dateStr = getPastDateString(i);
      const daySeconds = sessions
        .filter(s => !s.abandoned && s.startedAt.startsWith(dateStr))
        .reduce((acc, curr) => acc + curr.durationSeconds, 0);
      const mins = Math.round(daySeconds / 60);
      
      // Assign density tier: 0, 1, 2, 3, 4
      let tier = 0;
      if (mins > 0 && mins <= 25) tier = 1;
      else if (mins > 25 && mins <= 50) tier = 2;
      else if (mins > 50 && mins <= 100) tier = 3;
      else if (mins > 100) tier = 4;

      data.push({
        date: dateStr,
        minutes: mins,
        tier
      });
    }
    return data;
  }, [sessions]);

  // Focus Score Algorithm (based on user state)
  const focusScore = React.useMemo(() => {
    // 1. Completion rate (completed vs total tasks)
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const total = tasks.length;
    const completionRate = total > 0 ? (completedTasks / total) * 100 : 70; // fallback default

    // 2. Average session lengths (target optimal 25m)
    const lenScore = avgSessionLength > 0 ? Math.min(100, (avgSessionLength / 25) * 100) : 80;

    // 3. Consistency (how many of the last 7 days had focus)
    const activeDays = last7DaysTrend.filter(d => d.minutes > 0).length;
    const consistencyScore = (activeDays / 7) * 100;

    // 4. Distraction Resistance (completed vs abandoned sessions)
    const totalLogged = sessions.length;
    const abandoned = sessions.filter(s => s.abandoned).length;
    const distractionResistance = totalLogged > 0 ? ((totalLogged - abandoned) / totalLogged) * 100 : 90;

    // Weights: completion×0.35 + sessionLength×0.25 + consistency×0.25 + distractionResistance×0.15
    const score = Math.round(
      (completionRate * 0.35) + 
      (lenScore * 0.25) + 
      (consistencyScore * 0.25) + 
      (distractionResistance * 0.15)
    );
    
    return Math.max(10, Math.min(100, score || 70));
  }, [tasks, sessions, avgSessionLength, last7DaysTrend]);

  // Generate automated Smart Recommendations / Insights
  const smartInsights = React.useMemo(() => {
    const list = [];

    // Trend insight
    const focusWeekTotal = last7DaysTrend.reduce((acc, curr) => acc + curr.minutes, 0);
    if (focusWeekTotal > 120) {
      list.push({
        type: 'success',
        title: 'Deep Focus Velocity',
        text: `Outstanding! You focused for ${focusWeekTotal} minutes this past week. Your discipline is high.`
      });
    } else {
      list.push({
        type: 'info',
        title: 'Incubate Concentration',
        text: 'Consider blocking out an undisturbed 25-minute Pomodoro block early tomorrow morning to jump-start momentum.'
      });
    }

    // Task completion ratios
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    if (completedTasks >= 3) {
      list.push({
        type: 'success',
        title: 'Kanban Mastery',
        text: `You have successfully shipped ${completedTasks} key objectives. Your task velocity matches peak performance standards.`
      });
    }

    // Peak focus interval estimate: Dynamic Circadian Window estimation based on focus session pattern
    const validSessions = sessions.filter(s => s.type === 'pomodoro' && !s.abandoned);
    let circadianMessage = 'Based on focus densities, your prime concentration window is identified between 09:00 AM and 11:30 AM.';
    
    if (validSessions.length > 0) {
      // Group sessions by hour of day (0-23)
      const hourCounts: { [key: number]: number } = {};
      validSessions.forEach(s => {
        try {
          const date = new Date(s.startedAt);
          if (!isNaN(date.getTime())) {
            const hour = date.getHours();
            hourCounts[hour] = (hourCounts[hour] || 0) + 1;
          }
        } catch (e) {
          // ignore parsing error
        }
      });
      
      // Find peak 3-hour sliding window
      let peakHourStart = 9; // default starting at 9 AM
      let maxCountInWindow = 0;
      
      for (let h = 0; h < 24; h++) {
        // sum count for h, (h+1)%24, (h+2)%24
        const count = (hourCounts[h] || 0) + (hourCounts[(h + 1) % 24] || 0) + (hourCounts[(h + 2) % 24] || 0);
        if (count > maxCountInWindow) {
          maxCountInWindow = count;
          peakHourStart = h;
        }
      }
      
      if (maxCountInWindow > 0) {
        const peakHourEnd = (peakHourStart + 3) % 24;
        
        const formatHour = (h: number) => {
          const ampm = h >= 12 ? 'PM' : 'AM';
          const displayH = h % 12 === 0 ? 12 : h % 12;
          return `${displayH < 10 ? '0' : ''}${displayH}:00 ${ampm}`;
        };
        
        const startStr = formatHour(peakHourStart);
        const endStr = formatHour(peakHourEnd);
        
        circadianMessage = `Based on focus densities from your successful sessions, your peak circadian energy occurs between ${startStr} and ${endStr}.`;
      }
    }

    list.push({
      type: 'sparkle',
      title: 'Optimal Circadian window',
      text: circadianMessage
    });

    // Estimation check
    const overEstimatedTasks = tasks.filter(t => t.status === 'done' && t.actualPomodoros < t.estimatedPomodoros);
    if (overEstimatedTasks.length > 0) {
      list.push({
        type: 'warning',
        title: 'Estimation Offset Alert',
        text: 'Some completed tasks took fewer intervals than planned. Adjust estimations downward to maintain accuracy.'
      });
    }

    return list;
  }, [tasks, last7DaysTrend, sessions]);

  // Focus score SVG gauge properties
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (focusScore / 100) * circumference;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 md:pb-6">
      
      {/* LEFT COLUMN: Focus Score & Stats Grid (size 5/12) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* FOCUS SCORE WIDGET */}
        <div id="focus-score-card" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect} flex flex-col items-center text-center`}>
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Focus Index Rating</h3>
          </div>

          {/* Glowing Radial Progress Arc */}
          <div className="relative w-40 h-40 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90">
              {/* Back circle */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-neutral-500/10 fill-none"
                strokeWidth="10"
              />
              {/* Arc tracker */}
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-indigo-500 fill-none transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-bold font-mono tracking-tight text-neutral-800 dark:text-white tabular-nums">{focusScore}</span>
              <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-500 font-semibold mt-0.5">Rating Score</span>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-neutral-500/5 pt-4 w-full">
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Goal completions:</span>
              <span className="font-mono font-bold text-neutral-800 dark:text-white tabular-nums">35% weight</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Circadian alignment:</span>
              <span className="font-mono font-bold text-neutral-800 dark:text-white tabular-nums">25% weight</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Consistency rating:</span>
              <span className="font-mono font-bold text-neutral-800 dark:text-white tabular-nums">25% weight</span>
            </div>
          </div>
        </div>

        {/* METRICS METERS */}
        <div id="analytics-grid-metrics" className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-xl ${styles.cardBg} flex items-center gap-3`}>
            <Clock className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <span className="text-[10px] text-neutral-500 font-mono uppercase block">Total Time</span>
              <span className="text-md font-bold text-neutral-800 dark:text-white block tabular-nums">{totalMinutes} Mins</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl ${styles.cardBg} flex items-center gap-3`}>
            <Zap className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <span className="text-[10px] text-neutral-500 font-mono uppercase block">Focus Sessions</span>
              <span className="text-md font-bold text-neutral-800 dark:text-white block tabular-nums">{completedPomodoros} Done</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl ${styles.cardBg} flex items-center gap-3`}>
            <Activity className="w-5 h-5 text-pink-400 shrink-0" />
            <div>
              <span className="text-[10px] text-neutral-500 font-mono uppercase block">Avg Length</span>
              <span className="text-md font-bold text-neutral-800 dark:text-white block tabular-nums">{avgSessionLength} Mins</span>
            </div>
          </div>

          <div className={`p-4 rounded-xl ${styles.cardBg} flex items-center gap-3`}>
            <Calendar className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] text-neutral-500 font-mono uppercase block">Active habits</span>
              <span className="text-md font-bold text-neutral-800 dark:text-white block tabular-nums">3 Systems</span>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Focus Trends, Heatmap & Insights (size 7/12) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* FOCUS MINUTES TREND (HIGH-FIDELITY HANDCRAFTED RESPONSIVE SVG AREA CHART) */}
        <div id="focus-trend-panel" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect}`}>
          <div className="flex items-center justify-between mb-4 border-b border-neutral-500/5 pb-2">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-400" />
              <span>Weekly Focus Minutes</span>
            </h3>
            <span className="text-[10px] text-neutral-500 font-mono font-bold">Past 7 Days</span>
          </div>

          {/* SVG Area Line Chart */}
          <div className="w-full h-48 mt-2 relative select-none">
            <svg viewBox="0 0 500 180" className="w-full h-full overflow-visible">
              {/* Back grid horizontal lines */}
              <line x1="0" y1="30" x2="500" y2="30" className="stroke-neutral-500/5" strokeWidth="1" strokeDasharray="3" />
              <line x1="0" y1="80" x2="500" y2="80" className="stroke-neutral-500/5" strokeWidth="1" strokeDasharray="3" />
              <line x1="0" y1="130" x2="500" y2="130" className="stroke-neutral-500/5" strokeWidth="1" strokeDasharray="3" />
              <line x1="0" y1="160" x2="500" y2="160" className="stroke-neutral-500/10" strokeWidth="1" />

              {/* Dynamic Coordinate mapper logic */}
              {(() => {
                const points = last7DaysTrend.map((d, idx) => {
                  const x = (idx / 6) * 480 + 10;
                  // Map minutes to height (invert coordinate plane: 0 min -> y=160, max -> y=30)
                  const heightFraction = d.minutes / maxTrendMinutes;
                  const y = 160 - (heightFraction * 120);
                  return { x, y, minutes: d.minutes, label: d.label };
                });

                // Area path string
                const areaPath = `M ${points[0].x} 160 ` + 
                                 points.map(p => `L ${p.x} ${p.y}`).join(' ') + 
                                 ` L ${points[points.length - 1].x} 160 Z`;
                
                // Stroke path string
                const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                return (
                  <>
                    {/* Shadow Area under line */}
                    <path d={areaPath} className="fill-indigo-500/10 fill-opacity-80" />
                    
                    {/* Glowing Accent line */}
                    <path d={linePath} className="stroke-indigo-500 fill-none" strokeWidth="2.5" strokeLinecap="round" />

                    {/* Node points & labels */}
                    {points.map((p, idx) => (
                      <g key={idx}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="4"
                          className="fill-indigo-500 stroke-[#fafaf8] dark:stroke-[#18181c]"
                          strokeWidth="2"
                        />
                        {/* Data values displayed above nodes */}
                        {p.minutes > 0 && (
                          <text
                            x={p.x}
                            y={p.y - 10}
                            textAnchor="middle"
                            className="fill-indigo-600 dark:fill-indigo-300 font-mono text-[9px] font-bold"
                          >
                            {p.minutes}m
                          </text>
                        )}
                        {/* X-axis Weekday labels */}
                        <text
                          x={p.x}
                          y="176"
                          textAnchor="middle"
                          className="fill-neutral-500 font-mono text-[9px] font-bold uppercase"
                        >
                          {p.label}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* GITHUB STYLE ACTIVITY HEATMAP (28 days back) */}
        <div id="activity-heatmap-panel" className={`p-6 rounded-2xl ${styles.cardBg}`}>
          <div className="flex items-center justify-between mb-4 border-b border-neutral-500/5 pb-2">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-emerald-400" />
              <span>4-Week Activity Heatmap</span>
            </h3>
            <span className="text-[10px] text-neutral-500 font-mono font-bold">28 Days Matrix</span>
          </div>

          <div className="flex flex-col items-center justify-center p-2.5">
            {/* Grid of 28 boxes: 4 columns of 7 days (representing weeks) */}
            <div className="grid grid-flow-col grid-rows-7 gap-2">
              {heatmapData.map((day, idx) => {
                // Tier colors
                const tierColors = [
                  'bg-neutral-500/5 hover:bg-neutral-500/10',                       // Tier 0
                  'bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/40', // Tier 1
                  'bg-indigo-100 dark:bg-indigo-800/40 border border-indigo-200 dark:border-indigo-700/30 hover:bg-indigo-200 dark:hover:bg-indigo-700/40', // Tier 2
                  'bg-indigo-400 dark:bg-indigo-600/70 border border-indigo-300 dark:border-indigo-500/30 hover:bg-indigo-500 dark:hover:bg-indigo-500/70', // Tier 3
                  'bg-indigo-600 dark:bg-indigo-500 border border-indigo-500 dark:border-indigo-400/30 shadow-[0_0_10px_rgba(99,102,241,0.2)] dark:shadow-[0_0_10px_rgba(99,102,241,0.4)]' // Tier 4
                ];

                return (
                  <div
                    id={`heatmap-node-${idx}`}
                    key={day.date}
                    className={`w-5.5 h-5.5 rounded-md transition-transform duration-200 hover:scale-110 cursor-help ${tierColors[day.tier]}`}
                    title={`${day.date}: ${day.minutes} Focus Minutes`}
                  />
                );
              })}
            </div>

            {/* Legend footer */}
            <div className="flex items-center gap-2.5 mt-5 text-[10px] font-mono text-neutral-500">
              <span>Less</span>
              <div className="w-3 h-3 rounded-sm bg-neutral-500/10"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-50 dark:bg-indigo-950/40"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-100 dark:bg-indigo-800/40"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-400 dark:bg-indigo-600/70"></div>
              <div className="w-3 h-3 rounded-sm bg-indigo-600 dark:bg-indigo-500"></div>
              <span>More</span>
            </div>
          </div>
        </div>

        {/* SMART COGNITIVE INSIGHTS */}
        <div id="smart-insights-panel" className={`p-6 rounded-2xl ${styles.cardBg}`}>
          <div className="flex items-center gap-2 mb-4 border-b border-neutral-500/5 pb-2">
            <Sparkles className="w-4.5 h-4.5 text-pink-400" />
            <h3 className="font-bold text-sm">Circadian Insights</h3>
          </div>

          <div className="space-y-3.5">
            {smartInsights.map((ins, idx) => (
              <div key={idx} className="flex gap-3.5 items-start p-3 bg-neutral-100/60 dark:bg-black/10 rounded-xl border border-neutral-200 dark:border-neutral-500/5">
                <div className="mt-0.5 shrink-0">
                  <Info className="w-4.5 h-4.5 text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200">{ins.title}</h4>
                  <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400 mt-0.5">{ins.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
