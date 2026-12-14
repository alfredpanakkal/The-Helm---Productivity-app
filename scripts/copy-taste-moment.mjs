import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const source = join(process.cwd(), '.agents/vendor/taste-skill/skills/taste-skill/assets/moments');
const destination = join(process.cwd(), 'public/assets/moments');
const files = [
  'moments.js',
  'lib.js',
  'counter-rolls/moment.js',
  'counter-rolls/moment.css',
];

for (const file of files) {
  const from = join(source, file);
  const to = join(destination, file);
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
}
