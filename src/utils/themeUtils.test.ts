import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeThemePreference, resolveActiveTheme } from './themeUtils';

test('missing or unknown stored theme preferences default to system', () => {
  assert.equal(normalizeThemePreference(undefined), 'system');
  assert.equal(normalizeThemePreference('unknown' as never), 'system');
});

test('legacy light palettes migrate to the shared light theme', () => {
  for (const preference of ['slate', 'emerald', 'indigo', 'sand']) {
    assert.equal(normalizeThemePreference(preference), 'light');
  }
});

test('legacy dark palettes migrate to the shared dark theme', () => {
  assert.equal(normalizeThemePreference('dark'), 'dark');
  assert.equal(normalizeThemePreference('amoled'), 'dark');
});

test('system preference is preserved and follows the operating system', () => {
  assert.equal(normalizeThemePreference('system'), 'system');
  assert.equal(resolveActiveTheme('system', 'light'), 'light');
  assert.equal(resolveActiveTheme('system', 'dark'), 'dark');
});

test('explicit light and dark preferences override the operating system', () => {
  assert.equal(resolveActiveTheme('light', 'dark'), 'light');
  assert.equal(resolveActiveTheme('dark', 'light'), 'dark');
});
