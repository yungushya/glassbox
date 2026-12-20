const out = (text) => process.stdout.write(`${text}\n`);

import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const FAST_SLICE = [
  'home.spec.ts',
  'site-header.spec.ts',
  'glass-layout.spec.ts',
  'locale-routing.spec.ts'
];

const git = (args) =>
  spawnSync('git', args, { encoding: 'utf8' })
    .stdout.split('\n')
    .filter(Boolean);

const config = readFileSync('playwright.config.ts', 'utf8');
const ignored = [...config.matchAll(/'\*\*\/([\w.-]+\.spec\.ts)'/g)].map(
  (match) => match[1]
);
const specs = readdirSync('e2e').filter(
  (name) => name.endsWith('.spec.ts') && !ignored.includes(name)
);

const base = git(['rev-parse', '--verify', 'origin/main']).length
  ? 'origin/main'
  : 'HEAD';
const changed = [
  ...new Set([
    ...git(['diff', '--name-only', base]),
    ...git(['ls-files', '--others', '--exclude-standard'])
  ])
].filter((file) => existsSync(file));

const toKebab = (value) =>
  value
    .replace(/^use(?=[A-Z])/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();

const selected = new Set();

for (const file of changed) {
  const name = basename(file);

  if (file.startsWith('e2e/') && specs.includes(name)) {
    selected.add(name);
    continue;
  }

  if (!file.startsWith('src/')) continue;

  const stem = basename(file, extname(file)).replace(/\.(test|types)$/, '');
  const kebab = toKebab(stem);
  const moduleName = file.match(/^src\/modules\/([^/]+)\//)?.[1];

  for (const spec of specs) {
    const specName = spec.replace('.spec.ts', '');
    const text = readFileSync(`e2e/${spec}`, 'utf8');

    if (
      (kebab.length >= 4 && specName.includes(kebab)) ||
      (moduleName && specName.includes(moduleName)) ||
      (stem.length >= 8 && text.includes(stem))
    ) {
      selected.add(spec);
    }
  }
}

const matched = selected.size;

for (const spec of FAST_SLICE) {
  if (specs.includes(spec)) selected.add(spec);
}

const list = [...selected].sort();

out(
  `e2e:affected changed files: ${changed.length}, matched specs: ${matched}${matched === 0 ? ' (fast slice only)' : ''}`
);
out(list.map((spec) => `  e2e/${spec}`).join('\n'));

const result = spawnSync(
  'pnpm',
  [
    'exec',
    'playwright',
    'test',
    '--workers=4',
    ...list.map((spec) => `e2e/${spec}`),
    ...process.argv.slice(2)
  ],
  { stdio: 'inherit', shell: true }
);

process.exit(result.status ?? 1);
