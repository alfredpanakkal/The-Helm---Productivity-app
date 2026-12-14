import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('pre-paint theme bootstrap preserves system fallback for unknown preferences', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

  assert.match(html, /const isDarkPreference = preference === 'dark' \|\| preference === 'amoled';/);
  assert.match(html, /const isLightPreference = \['light', 'slate', 'emerald', 'indigo', 'sand'\]\.includes\(preference\);/);
  assert.match(html, /const theme = isDarkPreference \? 'dark' : isLightPreference \? 'light' : \(systemDark \? 'dark' : 'light'\);/);
});
