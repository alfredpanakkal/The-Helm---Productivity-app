import React from 'react';
import { FocusSession, Project, Task } from '../types';

interface FocusInsightsProps {
  sessions: FocusSession[];
  projects: Project[];
  tasks: Task[];
}

const periods = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7 days' },
  { id: '28d', label: '28 days' },
  { id: '12m', label: '12 months' }
] as const;

const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
};

export default function FocusInsights({ sessions, projects, tasks }: FocusInsightsProps) {
  const [period, setPeriod] = React.useState<(typeof periods)[number]['id']>('7d');
  const focusSessions = React.useMemo(
    () => sessions.filter(session =>
      session.type === 'pomodoro' &&
      !session.abandoned &&
      Number.isFinite(session.durationSeconds) &&
      session.durationSeconds > 0
    ),
    [sessions]
  );

  const now = new Date();
  const periodStart = new Date(now);
  periodStart.setHours(0, 0, 0, 0);
  if (period === '12m') periodStart.setFullYear(periodStart.getFullYear() - 1);
  else if (period === '7d') periodStart.setDate(periodStart.getDate() - 6);
  else if (period === '28d') periodStart.setDate(periodStart.getDate() - 27);

  const periodSeconds = focusSessions.reduce((total, session) => {
    const started = new Date(session.startedAt);
    return started >= periodStart && started <= now ? total + session.durationSeconds : total;
  }, 0);

  const projectTotals = new Map<string, number>();
  focusSessions.forEach(session => {
    const id = session.projectId || '';
    projectTotals.set(id, (projectTotals.get(id) || 0) + session.durationSeconds);
  });
  const projectRows = Array.from(projectTotals.entries()).map(([id, seconds]) => {
    const project = projects.find(item => item.id === id);
    return {
      id: id || 'unassigned',
      name: project?.name || 'No project',
      color: project?.color || '#9CA3AF',
      seconds
    };
  }).sort((a, b) => b.seconds - a.seconds);
  const projectSeconds = projectRows.reduce((total, item) => total + item.seconds, 0);
  let angle = 0;
  const gradient = projectRows.length
    ? `conic-gradient(${projectRows.map(item => {
        const start = angle;
        angle += projectSeconds ? item.seconds / projectSeconds * 360 : 0;
        return `${item.color} ${start}deg ${angle}deg`;
      }).join(', ')})`
    : 'var(--card-border)';

  const recent = [...focusSessions]
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, 8);

  return (
    <section className="lg:col-span-12 space-y-5" aria-label="Focus statistics">
      <div className="tactile-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-base">Focus time</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Completed Pomodoro sessions</p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Focus statistics period" role="group">
            {periods.map(item => (
              <button
                key={item.id}
                type="button"
                aria-pressed={period === item.id}
                onClick={() => setPeriod(item.id)}
                className={`min-h-[44px] rounded-full border px-3 text-xs font-medium ${period === item.id ? 'border-[var(--accent-primary)] bg-[var(--accent-light-bg)] text-[var(--accent-primary)]' : 'border-[var(--card-border)] text-[var(--text-secondary)]'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-5 text-3xl font-semibold tabular-nums">{formatDuration(periodSeconds)}</p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">{focusSessions.filter(session => new Date(session.startedAt) >= periodStart && new Date(session.startedAt) <= now).length} completed sessions in this period</p>
      </div>

      <div className="tactile-card p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="font-semibold text-base">Time by project</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">All completed focus sessions, including unassigned time</p>
        </div>
        {projectRows.length ? (
          <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] items-center gap-6">
            <div className="relative mx-auto h-48 w-48 rounded-full" style={{ background: gradient }}>
              <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-[var(--card-bg)]">
                <span className="text-xl font-semibold tabular-nums">{formatDuration(projectSeconds)}</span>
                <span className="text-xs text-[var(--text-secondary)]">total</span>
              </div>
            </div>
            <div>
              {projectRows.map(item => (
                <div key={item.id} className="flex items-center gap-3 border-b border-[var(--card-border)] py-3 last:border-0">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.name}</span>
                  <span className="text-sm tabular-nums">{formatDuration(item.seconds)}</span>
                  <span className="w-14 text-right text-xs tabular-nums text-[var(--text-secondary)]">{projectSeconds ? (item.seconds / projectSeconds * 100).toFixed(1) : '0.0'}%</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-[var(--text-secondary)]">Complete a focus session to see your project breakdown.</p>
        )}
      </div>

      <div className="tactile-card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="font-semibold text-base">Recent sessions</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Your eight latest completed focus sessions</p>
        </div>
        {recent.length ? recent.map(session => {
          const task = tasks.find(item => item.id === session.taskId);
          const project = projects.find(item => item.id === session.projectId);
          return (
            <div key={session.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] py-3 last:border-0">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{task?.name || 'Focus session'}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{project?.name || 'No project'} · {new Date(session.completedAt).toLocaleString()}</p>
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums">{formatDuration(session.durationSeconds)}</span>
            </div>
          );
        }) : <p className="py-8 text-center text-sm text-[var(--text-secondary)]">Your completed focus sessions will appear here.</p>}
      </div>
    </section>
  );
}
