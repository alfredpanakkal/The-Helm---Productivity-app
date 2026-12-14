import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const expectedSource = '.agents/vendor/taste-skill/skills/taste-skill/assets/moments';
const requiredAssets = [
  'moments.js',
  'lib.js',
  'counter-rolls/moment.js',
  'counter-rolls/moment.css',
];

test('moment asset copy script uses the checked-out Taste Skill submodule', () => {
  const script = readFileSync(new URL('./copy-taste-moment.mjs', import.meta.url), 'utf8');
  const sourceMatch = script.match(/const source = join\(process\.cwd\(\), '([^']+)'\);/);

  assert.ok(sourceMatch, 'copy script must declare its source directory');
  assert.equal(sourceMatch[1], expectedSource, 'copy script must use the pinned Taste Skill submodule path');

  for (const asset of requiredAssets) {
    assert.ok(
      existsSync(join(process.cwd(), expectedSource, asset)),
      `Taste Skill asset is missing: ${asset}`,
    );
  }
});
