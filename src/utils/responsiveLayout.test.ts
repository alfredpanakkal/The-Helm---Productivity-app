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
