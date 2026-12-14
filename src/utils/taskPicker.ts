export type SuggestionNavigationKey = 'ArrowDown' | 'ArrowUp' | 'Home' | 'End';

export const getNextSuggestionIndex = (
  currentIndex: number,
  key: SuggestionNavigationKey,
  optionCount: number,
): number => {
  if (!Number.isInteger(optionCount) || optionCount <= 0) return -1;

  const lastIndex = optionCount - 1;
  const safeIndex = Number.isInteger(currentIndex)
    ? Math.min(Math.max(currentIndex, -1), lastIndex)
    : -1;

  switch (key) {
    case 'Home':
      return 0;
    case 'End':
      return lastIndex;
    case 'ArrowDown':
      return safeIndex < 0 ? 0 : Math.min(safeIndex + 1, lastIndex);
    case 'ArrowUp':
      return safeIndex < 0 ? lastIndex : Math.max(safeIndex - 1, 0);
  }
};
