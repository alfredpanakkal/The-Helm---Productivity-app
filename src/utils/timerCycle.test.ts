import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextFocusRound } from './timerCycle';

test('advances to a short break before the configured round limit', () => {
  assert.deepEqual(getNextFocusRound(0, 4), { mode: 'shortBreak', completedRounds: 1 });
  assert.deepEqual(getNextFocusRound(2, 4), { mode: 'shortBreak', completedRounds: 3 });
});

test('starts a long break and resets the round after the configured limit', () => {
  assert.deepEqual(getNextFocusRound(3, 4), { mode: 'longBreak', completedRounds: 0 });
  assert.deepEqual(getNextFocusRound(1, 2), { mode: 'longBreak', completedRounds: 0 });
});

test('clamps invalid round settings to the supported range', () => {
  assert.deepEqual(getNextFocusRound(0, 1), { mode: 'shortBreak', completedRounds: 1 });
  assert.deepEqual(getNextFocusRound(0, 99), { mode: 'shortBreak', completedRounds: 1 });
  assert.deepEqual(getNextFocusRound(0, Number.NaN), { mode: 'shortBreak', completedRounds: 1 });
});
