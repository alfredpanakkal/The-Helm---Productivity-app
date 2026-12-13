import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mobile focus workspace reserves the full bottom dock and safe area', () => {
  const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
  const finalMobileOverrides = css.slice(css.lastIndexOf('@media (max-width: 767px) {'));

  assert.match(finalMobileOverrides, /height:\s*calc\(100dvh - 45px - env\(safe-area-inset-bottom\)\)/);
  assert.match(finalMobileOverrides, /max-height:\s*calc\(100dvh - 45px - env\(safe-area-inset-bottom\)\)/);
  assert.match(finalMobileOverrides, /#app-main\s*\{[^}]*padding-bottom:\s*calc\(45px \+ env\(safe-area-inset-bottom\)\)/s);
  assert.match(finalMobileOverrides, /overflow:\s*visible/);
});

test('timer mode and preset selectors keep the shared 44px touch target', () => {
  const homeCss = readFileSync(new URL('../../public/pomodoro-home.css', import.meta.url), 'utf8');
  const selectRules = [...homeCss.matchAll(/\.helm-timer-details select\\s*\\{([^}]+)\\}/g)];

  assert.ok(selectRules.length > 0, 'timer select styles must exist');
  for (const [, declarations] of selectRules) {
    assert.match(declarations, /min-height:\\s*44px/);
  }
});
