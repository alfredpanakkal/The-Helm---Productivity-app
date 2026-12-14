import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextSuggestionIndex } from './taskPicker';

test('ArrowDown starts at the first suggestion and advances without wrapping', () => {
  assert.equal(getNextSuggestionIndex(-1, 'ArrowDown', 3), 0);
  assert.equal(getNextSuggestionIndex(0, 'ArrowDown', 3), 1);
  assert.equal(getNextSuggestionIndex(2, 'ArrowDown', 3), 2);
});

test('ArrowUp starts at the last suggestion and moves backwards without wrapping', () => {
  assert.equal(getNextSuggestionIndex(-1, 'ArrowUp', 3), 2);
  assert.equal(getNextSuggestionIndex(2, 'ArrowUp', 3), 1);
  assert.equal(getNextSuggestionIndex(0, 'ArrowUp', 3), 0);
});

test('Home and End move to the first and last suggestion', () => {
  assert.equal(getNextSuggestionIndex(1, 'Home', 4), 0);
  assert.equal(getNextSuggestionIndex(1, 'End', 4), 3);
});

test('navigation returns -1 when there are no suggestions', () => {
  assert.equal(getNextSuggestionIndex(-1, 'ArrowDown', 0), -1);
  assert.equal(getNextSuggestionIndex(0, 'ArrowUp', 0), -1);
});
