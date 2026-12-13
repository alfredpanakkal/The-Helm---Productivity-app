import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const readToken = (block: string, name: string): string => {
  const match = block.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`));
  assert.ok(match, `Missing theme token: ${name}`);
  return match[1];
};

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const linear = channels.map(value => value <= 0.04045
    ? value / 12.92
    : ((value + 0.055) / 1.055) ** 2.4);
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
};

const contrastRatio = (foreground: string, background: string): number => {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};

test('shared Moss text and action token pairs meet WCAG AA contrast', () => {
  const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
  const lightBlock = css.match(/:root, \[data-theme="light"\][^{]*\{([^}]+)\}/)?.[1];
  const darkBlock = css.match(/\[data-theme="dark"\][^{]*\{([^}]+)\}/)?.[1];
  assert.ok(lightBlock, 'Light theme token block must exist');
  assert.ok(darkBlock, 'Dark theme token block must exist');

  for (const [name, block] of [['light', lightBlock], ['dark', darkBlock]] as const) {
    const pairs = [
      ['text-primary', 'app-bg'],
      ['text-primary', 'card-bg'],
      ['text-secondary', 'app-bg'],
      ['text-secondary', 'card-bg'],
      ['accent-primary', 'app-bg'],
      ['accent-foreground', 'accent-primary'],
      ['accent-foreground', 'accent-hover'],
      ['accent-light', 'accent-light-bg']
    ] as const;

    for (const [foregroundName, backgroundName] of pairs) {
      const ratio = contrastRatio(readToken(block, foregroundName), readToken(block, backgroundName));
      assert.ok(ratio >= 4.5, `${name} ${foregroundName} on ${backgroundName} contrast is ${ratio.toFixed(2)}:1`);
    }
  }
});
