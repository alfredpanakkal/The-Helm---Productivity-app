import test from 'node:test';
import assert from 'node:assert/strict';
import { FocusSession } from '../types';
import {
  buildDailyFocusSeconds,
  buildHeatmapData,
  buildLast7DaysTrend,
  getCompletedFocusSessions,
  getFocusStartWindow,
  getLocalDateKey,
  getPastDateString
} from './analytics';

const session = (
  id: string,
  startedAt: string,
  options: Partial<FocusSession> = {}
): FocusSession => ({
  id,
  type: 'pomodoro',
  startedAt,
  completedAt: startedAt,
  durationSeconds: 25 * 60,
  taskId: null,
  projectId: null,
  abandoned: false,
  ...options
});

test('completed focus sessions exclude breaks, abandoned sessions and invalid durations', () => {
  const valid = session('valid', '2026-12-02T09:00:00');
  const sessions = [
    valid,
    session('break', '2026-12-02T09:30:00', { type: 'shortBreak' }),
    session('abandoned', '2026-12-02T10:00:00', { abandoned: true }),
    session('zero', '2026-12-02T10:30:00', { durationSeconds: 0 }),
    session('negative', '2026-12-02T11:00:00', { durationSeconds: -30 }),
    session('infinite', '2026-12-02T11:30:00', { durationSeconds: Number.POSITIVE_INFINITY }),
    session('bad-date', 'not-a-date')
  ];

  assert.deepEqual(getCompletedFocusSessions(sessions).map(item => item.id), ['valid']);
});

test('local date keys use local calendar fields rather than UTC date slices', () => {
  const localDate = new Date(2026, 11, 2, 0, 30);
  assert.equal(getLocalDateKey(localDate), '2026-12-02');
  assert.equal(getPastDateString(0, localDate), '2026-12-02');
  assert.equal(getPastDateString(1, localDate), '2026-12-01');
});

test('daily totals aggregate completed focus seconds by local date', () => {
  const sessions = [
    session('a', '2026-12-02T09:00:00', { durationSeconds: 1500 }),
    session('b', '2026-12-02T10:00:00', { durationSeconds: 900 }),
    session('c', '2026-12-01T10:00:00', { durationSeconds: 600 })
  ];
  const totals = buildDailyFocusSeconds(sessions);

  assert.equal(totals.get('2026-12-02'), 2400);
  assert.equal(totals.get('2026-12-01'), 600);
});

test('weekly trend always contains seven ordered local dates', () => {
  const now = new Date(2026, 11, 2, 12);
  const date = getPastDateString(0, now);
  const trend = buildLast7DaysTrend(new Map([[date, 1500]]), now);

  assert.equal(trend.length, 7);
  assert.equal(trend[6].date, '2026-12-02');
  assert.equal(trend[6].minutes, 25);
  assert.equal(trend[0].date, '2026-11-26');
});

test('four-week heatmap has 28 days and uses the documented activity tiers', () => {
  const now = new Date(2026, 11, 2, 12);
  const today = getPastDateString(0, now);
  const yesterday = getPastDateString(1, now);
  const data = buildHeatmapData(new Map([
    [today, 25 * 60],
    [yesterday, 101 * 60]
  ]), now);

  assert.equal(data.length, 28);
  assert.equal(data[26].tier, 4);
  assert.equal(data[27].tier, 1);
});

test('start-time window stays hidden until five sessions span three days', () => {
  const now = new Date(2026, 11, 2, 12);
  const fourSessions = [
    session('a', '2026-12-02T09:00:00'),
    session('b', '2026-12-02T10:00:00'),
    session('c', '2026-12-01T09:00:00'),
    session('d', '2026-11-30T10:00:00')
  ];

  assert.equal(getFocusStartWindow(fourSessions, now), null);
  const fiveSessionsAcrossTwoDays = [
    session('a', '2026-12-02T09:00:00'),
    session('b', '2026-12-02T10:00:00'),
    session('c', '2026-12-02T11:00:00'),
    session('d', '2026-12-01T09:00:00'),
    session('e', '2026-12-01T10:00:00')
  ];
  assert.equal(getFocusStartWindow(fiveSessionsAcrossTwoDays, now), null);
});

test('start-time window reports a three-hour window from a sufficient sample', () => {
  const now = new Date(2026, 11, 2, 12);
  const sessions = [
    session('a', '2026-12-02T09:00:00'),
    session('b', '2026-12-02T10:00:00'),
    session('c', '2026-12-01T09:30:00'),
    session('d', '2026-12-01T10:30:00'),
    session('e', '2026-11-30T11:00:00')
  ];
  const window = getFocusStartWindow(sessions, now);

  assert.deepEqual(window, {
    start: '09:00 AM',
    end: '12:00 PM',
    count: 5,
    days: 3
  });
});

test('start-time window wraps correctly across midnight', () => {
  const now = new Date(2026, 11, 2, 12);
  const sessions = [
    session('a', '2026-12-02T23:00:00'),
    session('b', '2026-12-02T23:30:00'),
    session('c', '2026-12-01T00:30:00'),
    session('d', '2026-12-01T01:00:00'),
    session('e', '2026-11-30T23:45:00')
  ];

  assert.deepEqual(getFocusStartWindow(sessions, now), {
    start: '11:00 PM',
    end: '02:00 AM',
    count: 5,
    days: 3
  });
});
