import { FocusSession } from '../types';

export interface DailyFocus {
  date: string;
  label: string;
  minutes: number;
}

export interface HeatmapDay {
  date: string;
  minutes: number;
  tier: number;
}

export interface FocusStartWindow {
  start: string;
  end: string;
  count: number;
  days: number;
}

export const getLocalDateKey = (value: string | Date): string | null => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getPastDateString = (daysAgo: number, now = new Date()): string => {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  date.setDate(date.getDate() - daysAgo);
  return getLocalDateKey(date) ?? '';
};

export const getCompletedFocusSessions = (sessions: FocusSession[]): FocusSession[] =>
  sessions.filter(session =>
    session.type === 'pomodoro' &&
    !session.abandoned &&
    Number.isFinite(session.durationSeconds) &&
    session.durationSeconds > 0 &&
    !Number.isNaN(Date.parse(session.startedAt))
  );

export const buildDailyFocusSeconds = (sessions: FocusSession[]): Map<string, number> => {
  const totals = new Map<string, number>();

  sessions.forEach(session => {
    const dateKey = getLocalDateKey(session.startedAt);
    if (!dateKey) return;
    totals.set(dateKey, (totals.get(dateKey) ?? 0) + session.durationSeconds);
  });

  return totals;
};

export const buildLast7DaysTrend = (
  dailyFocusSeconds: Map<string, number>,
  now = new Date()
): DailyFocus[] => Array.from({ length: 7 }, (_, index) => {
  const date = getPastDateString(6 - index, now);
  const label = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
  return {
    date,
    label,
    minutes: Math.round((dailyFocusSeconds.get(date) ?? 0) / 60)
  };
});

export const buildHeatmapData = (
  dailyFocusSeconds: Map<string, number>,
  now = new Date()
): HeatmapDay[] => Array.from({ length: 28 }, (_, index) => {
  const date = getPastDateString(27 - index, now);
  const minutes = Math.round((dailyFocusSeconds.get(date) ?? 0) / 60);
  const tier = minutes === 0 ? 0
    : minutes <= 25 ? 1
    : minutes <= 50 ? 2
    : minutes <= 100 ? 3
    : 4;

  return { date, minutes, tier };
});

const formatHour = (hour: number): string => {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${String(displayHour).padStart(2, '0')}:00 ${period}`;
};

export const getFocusStartWindow = (
  completedFocusSessions: FocusSession[],
  now = new Date()
): FocusStartWindow | null => {
  const earliestDate = getPastDateString(27, now);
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
    hourlyCounts[new Date(session.startedAt).getHours()] += 1;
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
};
