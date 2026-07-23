/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Award, 
  Flame, 
  CheckCircle2, 
  Timer, 
  Zap, 
  Sparkles,
  Trophy,
  Compass,
  Hourglass,
  Lock,
  Unlock,
  ShieldCheck
} from 'lucide-react';
import { Achievement, AppTheme, UserStats } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface AchievementsViewProps {
  theme: AppTheme;
  achievements: Achievement[];
  stats: UserStats;
}

const ICON_MAP: Record<string, any> = {
  Award: Award,
  Flame: Flame,
  CheckCircle2: CheckCircle2,
  Timer: Timer,
  Zap: Zap,
  Sparkles: Sparkles,
  Trophy: Trophy,
  Compass: Compass,
  Hourglass: Hourglass
};

export default function AchievementsView({
  theme,
  achievements,
  stats
}: AchievementsViewProps) {
  const styles = THEME_MAP[theme];

  // Calculations
  const xpNeeded = stats.level * 1000;
  const xpProgressPercent = Math.min(100, Math.floor((stats.xp / xpNeeded) * 100));
  
  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const totalAwardedXp = achievements.filter(a => a.unlocked).reduce((sum, current) => sum + current.xpReward, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-32 md:pb-6">
      
      {/* LEFT COLUMN: Level & Stats Ledger (size 4/12) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* PLAYER STATUS CARD */}
        <div id="achievements-player-card" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect} flex flex-col items-center text-center`}>
          <div className="relative mb-4">
            {/* Level avatar with a double-layered border ring */}
            <div className="w-24 h-24 rounded-full bg-indigo-500/10 border-4 border-indigo-500/20 flex items-center justify-center font-black text-4xl text-indigo-400 shadow-xl shadow-indigo-500/5 animate-pulse">
              {stats.level}
            </div>
            <span className="absolute bottom-0 right-0 p-1.5 rounded-full bg-amber-500 text-black border-2 border-[#18181c]">
              <Trophy className="w-4 h-4 fill-current" />
            </span>
          </div>

          <h2 className="font-bold text-lg text-neutral-800 dark:text-white tracking-tight">Focus Specialist</h2>
          <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-400 uppercase mt-0.5">Tier {stats.level} Scholar</span>

          {/* Level Progress meter */}
          <div className="w-full mt-6 space-y-2 border-t border-neutral-500/5 pt-4">
            <div className="flex justify-between items-center text-xs text-neutral-400 font-mono">
              <span>Experience (XP):</span>
              <span>{stats.xp} / {xpNeeded} XP</span>
            </div>
            <div className="w-full bg-neutral-500/25 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-indigo-500 h-full transition-all duration-700" 
                style={{ width: `${xpProgressPercent}%` }}
              ></div>
            </div>
            <span className="text-[10px] text-neutral-500 font-mono block text-right mt-1">
              {xpNeeded - stats.xp} XP to Level {stats.level + 1}
            </span>
          </div>
        </div>

        {/* MEDAL SUMMARY METER */}
        <div className={`p-5 rounded-2xl ${styles.cardBg} space-y-4`}>
          <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-neutral-400 border-b border-neutral-500/5 pb-2">Gamified Statistics</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Achievements unlocked:</span>
              <span className="font-mono font-bold text-indigo-400">{unlockedCount} of {totalCount} ({Math.round((unlockedCount/totalCount)*100)}%)</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Total bonus XP harvested:</span>
              <span className="font-mono font-bold text-emerald-400">+{totalAwardedXp} XP</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Focus Session streak:</span>
              <span className="font-mono font-bold text-amber-500">{stats.streakDays} Days</span>
            </div>
            <div className="flex justify-between text-xs text-neutral-400">
              <span>Completed Tomato count:</span>
              <span className="font-mono font-bold text-pink-400">{stats.completedPomodoros} 🍅</span>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Achievements grid (size 8/12) */}
      <div className="lg:col-span-8 space-y-4">
        
        {/* MEDALS LIST */}
        <div id="achievements-badges-panel" className={`p-6 rounded-2xl ${styles.cardBg} ${styles.glowEffect}`}>
          <div className="flex items-center justify-between mb-5 border-b border-neutral-500/10 pb-3">
            <div>
              <h2 className="font-bold tracking-tight text-md">Unlocked Milestones & Badges</h2>
              <p className="text-xs text-neutral-400">Complete tasks and keep up streaks to unlock exclusive badges and XP.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map(ach => {
              const IconComp = ICON_MAP[ach.iconName] || Award;
              const isUnlocked = ach.unlocked;

              return (
                <div 
                  id={`badge-card-${ach.id}`}
                  key={ach.id} 
                  className={`p-4 rounded-xl border flex gap-3.5 items-start transition-all relative overflow-hidden ${
                    isUnlocked 
                      ? `${styles.cardBgHover} border-indigo-500/30 bg-indigo-500/[0.02]` 
                      : 'border-neutral-500/5 bg-neutral-500/[0.01] opacity-60'
                  }`}
                >
                  {/* Lock Indicator Background Overlay */}
                  {!isUnlocked && (
                    <div className="absolute top-2.5 right-2.5 text-neutral-500 opacity-60">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                  )}
                  {isUnlocked && (
                    <div className="absolute top-2.5 right-2.5 text-indigo-400 opacity-80" title="Unlocked!">
                      <Unlock className="w-3.5 h-3.5" />
                    </div>
                  )}

                  {/* Badge Icon Frame */}
                  <div className={`p-3 rounded-xl shrink-0 ${
                    isUnlocked 
                      ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 shadow-lg shadow-indigo-500/5' 
                      : 'bg-neutral-500/5 text-neutral-500 border border-neutral-500/10'
                  }`}>
                    <IconComp className="w-5.5 h-5.5" />
                  </div>

                  {/* Text descriptions */}
                  <div className="space-y-1">
                    <h4 className={`text-sm font-bold ${isUnlocked ? 'text-neutral-800 dark:text-neutral-100' : 'text-neutral-500'}`}>
                      {ach.title}
                    </h4>
                    <p className="text-xs text-neutral-400 leading-normal">
                      {ach.description}
                    </p>

                    {/* XP reward label & progress indicators */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                        isUnlocked ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/10' : 'bg-neutral-500/10 text-neutral-500'
                      }`}>
                        +{ach.xpReward} XP Reward
                      </span>

                      {!isUnlocked && ach.progressTarget > 0 && (
                        <span className="text-[9px] font-mono text-neutral-500">
                          ({ach.progressCurrent} / {ach.progressTarget})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
