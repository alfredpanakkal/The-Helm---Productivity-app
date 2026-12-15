import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mobile focus workspace can grow without being pinned behind the bottom dock', () => {
  const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
  const finalMobileOverrides = css.slice(css.lastIndexOf('@media (max-width: 767px) {'));
  const focusRule = finalMobileOverrides.match(/#focus-session-section\.helm-focus-page\s*\{([^}]+)\}/);

  assert.ok(focusRule, 'the final mobile rule must override the higher-specificity public focus styles');
  assert.match(focusRule[1], /min-height:\s*100dvh/);
  
  
  assert.match(finalMobileOverrides, /#app-main\s*\{[^}]*padding-bottom:\s*calc\(45px \+ env\(safe-area-inset-bottom\)\)/s);
  assert.match(css, /@media \(min-width: 900px\) and \(max-height: 950px\)[\s\S]*?\.helm-timer-dial\s*\{[^}]*width:\s*clamp\(190px, 15vw, 220px\)/);
  assert.match(css, /@media \(min-width: 768px\) and \(max-width: 899px\)[\s\S]*?#focus-session-section \.wrap\.app-content-wrap\s*\{[^}]*width:\s*calc\(100% - 128px\)/);
  const dockRules = [...css.matchAll(/#bottom-dock-nav\s*\{([^}]+)\}/g)];
  assert.ok(
    dockRules.some(([, declarations]) => /height:\s*calc\(45px \+ env\(safe-area-inset-bottom\)\)/.test(declarations)),
    'the mobile dock height must match the reserved content space',
  );
});

test('timer mode and preset selectors keep the shared 44px touch target', () => {
  const homeCss = readFileSync(new URL('../../public/pomodoro-home.css', import.meta.url), 'utf8');
  const selectRules = [...homeCss.matchAll(/\.helm-timer-details select\s*\{([^}]+)\}/g)];

  assert.ok(selectRules.length > 0, 'timer select styles must exist');
  for (const [, declarations] of selectRules) {
    assert.match(declarations, /min-height:\s*44px/);
  }
});
