export type BreakMode = 'shortBreak' | 'longBreak';

export interface FocusRoundTransition {
  mode: BreakMode;
  completedRounds: number;
}

export const getNextFocusRound = (
  completedRounds: number,
  roundsBeforeLongBreak: number
): FocusRoundTransition => {
  const safeCompleted = Number.isFinite(completedRounds)
    ? Math.max(0, Math.floor(completedRounds))
    : 0;
  const safeTarget = Number.isFinite(roundsBeforeLongBreak)
    ? Math.min(15, Math.max(2, Math.floor(roundsBeforeLongBreak)))
    : 4;
  const nextRound = safeCompleted + 1;

  return nextRound >= safeTarget
    ? { mode: 'longBreak', completedRounds: 0 }
    : { mode: 'shortBreak', completedRounds: nextRound };
};
