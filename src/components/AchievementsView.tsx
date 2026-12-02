/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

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
  CalendarCheck,
  Lock,
  Unlock,
  type LucideIcon
} from 'lucide-react';
import { Achievement, AppTheme, UserStats } from '../types';
import { THEME_MAP } from '../utils/themeUtils';

interface AchievementsViewProps {
  theme: AppTheme;
  achievements: Achievement[];
  stats: UserStats;
}

const ICON_MAP: Record<string, LucideIcon> = {
  Award,
  Flame,
  CheckCircle2,
  Timer,
  Zap,
  Sparkles,
  Trophy,
  Compass,
  Hourglass,
  CalendarCheck
};

export default function AchievementsView({ theme, achievements, stats }: AchievementsViewProps) {
  const styles = THEME_MAP[theme];
  const currentLevel = Math.max(1, Math.floor(Number.isFinite(stats.level) ? stats.level : 1));
  const currentXp = Math.max(0, Number.isFinite(stats.xp) ? stats.xp : 0);
  const xpNeeded = currentLevel * 1000;
  const xpRemaining = Math.max(0, xpNeeded - currentXp);
  const xpProgressPercent = Math.min(100, Math.round((currentXp / xpNeeded) * 100));

  const unlockedCount = achievements.filter(achievement => achievement.unlocked).length;
  const totalCount = achievements.length;
  const completionPercent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  const totalAwardedXp = achievements
    .filter(achievement => achievement.unlocked)
    .reduce((total, achievement) => total + achievement.xpReward, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 pb-24 md:pb-6">
      <div className="lg:col-span-12">
        <h2 className="text-xl font-semibold tracking-tight">Achievements</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Milestones earned through focus sessions, tasks and habits.</p>
      </div>

      <section className="lg:col-span-4 space-y-4" aria-label="Progress summary">
        <div id="achievements-player-card" className={`tactile-card p-5 ${styles.cardBg}`}>
          <p className="text-sm text-[var(--text-secondary)]">Current level</p>
          <div className="flex items-end justify-between gap-3 mt-1">
            <h3 className="text-3xl font-semibold tracking-tight tabular-nums">Level {currentLevel}</h3>
            <span className="text-sm font-mono text-[var(--text-secondary)] tabular-nums">{currentXp} / {xpNeeded} XP</span>
          </div>

          <div
            className="w-full h-2 bg-[var(--input-bg)] border border-[var(--input-border)] rounded-full overflow-hidden mt-4"
            role="progressbar"
            aria-label="Progress to next level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={xpProgressPercent}
          >
            <div
              className="h-full bg-[var(--accent-primary)] transition-[width] duration-300"
              style={{ width: `${xpProgressPercent}%` }}
            />
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-2">
            {xpRemaining} XP to level {currentLevel + 1}
          </p>
        </div>

        <div className={`tactile-card p-5 ${styles.cardBg}`}>
          <h3 className="font-semibold text-base mb-4">Milestone summary</h3>
          <dl className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-sm text-[var(--text-secondary)]">Unlocked</dt>
              <dd className="text-sm font-semibold tabular-nums">{unlockedCount} / {totalCount} ({completionPercent}%)</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-sm text-[var(--text-secondary)]">XP from milestones</dt>
              <dd className="text-sm font-semibold tabular-nums">+{totalAwardedXp} XP</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-sm text-[var(--text-secondary)]">Completed focus sessions</dt>
              <dd className="text-sm font-semibold tabular-nums">{stats.completedPomodoros}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="lg:col-span-8" aria-labelledby="achievements-list-title">
        <div id="achievements-badges-panel" className={`tactile-card p-5 sm:p-6 ${styles.cardBg}`}>
          <div className="mb-5">
            <h3 id="achievements-list-title" className="font-semibold text-base">Milestones</h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Progress updates as you complete the requirements.</p>
          </div>

          {totalCount === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium">No milestones available</p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">New milestones will appear here when they are configured.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {achievements.map(achievement => {
                const Icon = ICON_MAP[achievement.iconName] || Award;
                const isUnlocked = achievement.unlocked;
                const progressTarget = Number.isFinite(achievement.progressTarget) ? Math.max(0, achievement.progressTarget) : 0;
                const progressCurrent = Number.isFinite(achievement.progressCurrent) ? Math.max(0, achievement.progressCurrent) : 0;
                const progress = Math.min(progressCurrent, progressTarget);

                return (
                  <article
                    id={`badge-card-${achievement.id}`}
                    key={achievement.id}
                    className={`p-4 rounded-lg border flex gap-3 items-start min-w-0 ${
                      isUnlocked
                        ? 'border-[var(--accent-primary)]/30 bg-[var(--accent-light-bg)]'
                        : 'border-[var(--card-border)]'
                    }`}
                  >
                    <div className={`p-2.5 rounded-md shrink-0 ${
                      isUnlocked
                        ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-light)]'
                        : 'bg-[var(--input-bg)] text-[var(--text-secondary)]'
                    }`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">{achievement.title}</h4>
                        {isUnlocked
                          ? <Unlock className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-label="Unlocked" />
                          : <Lock className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-label="Locked" />
                        }
                      </div>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-1">{achievement.description}</p>

                      <div className="flex items-center justify-between gap-2 mt-3">
                        <span className="text-xs font-mono text-[var(--text-secondary)]">+{achievement.xpReward} XP</span>
                        {isUnlocked ? (
                          <span className="text-xs font-medium text-[var(--accent-primary)]">Unlocked</span>
                        ) : achievement.progressTarget > 0 ? (
                          <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                            {progress} / {progressTarget}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
