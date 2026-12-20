const out = (text) => process.stdout.write(`${text}\n`);

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const MARKER = join(ROOT, '.next', 'BUILD_ID');
const INPUT_DIRS = ['src', 'public', 'worklog'];
const INPUT_FILES = [
  'package.json',
  'pnpm-lock.yaml',
  'next.config.ts',
  'tsconfig.json',
  'postcss.config.mjs'
];

const newestInDir = (dir) => {
  if (!existsSync(dir)) return 0;

  let newest = 0;

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    const time = entry.isDirectory()
      ? newestInDir(path)
      : statSync(path).mtimeMs;

    if (time > newest) newest = time;
  }

  return newest;
};

const newestSource = () => {
  const times = INPUT_DIRS.map((dir) => newestInDir(join(ROOT, dir)));

  for (const file of INPUT_FILES) {
    const path = join(ROOT, file);

    if (existsSync(path)) times.push(statSync(path).mtimeMs);
  }

  return Math.max(...times);
};

const isForced =
  process.argv.includes('--force') || process.env.FORCE_BUILD === '1';
const isFresh =
  !isForced && existsSync(MARKER) && statSync(MARKER).mtimeMs >= newestSource();

if (isFresh) {
  out('ensure-build: sources unchanged, build skipped');
  process.exit(0);
}

out(
  isForced
    ? 'ensure-build: forced build'
    : 'ensure-build: sources changed, building'
);

const result = spawnSync('pnpm', ['build'], { stdio: 'inherit', shell: true });

process.exit(result.status ?? 1);
