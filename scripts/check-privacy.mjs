import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

import { validateCommits } from './commits-lib.mjs';

const COMMITS_FILE = 'src/data/commits.json';

const SCOPE_DIRS = ['worklog/', 'src/', 'public/'];
const SCOPE_FILES = ['AI_WORKLOG.md', 'README.md'];
const SKIPPED_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.pdf'
]);
const EXAMPLE_DOMAINS = /@(example\.(com|org|net|ru)|localhost)\b/i;
const ALLOWED_GITHUB_OWNERS = new Set(['actions']);

const RULES = [
  { name: 'telegram', pattern: /\b(t\.me|telegram\.(me|org))\b/gi },
  { name: 'mailto', pattern: /mailto:/gi },
  {
    name: 'email',
    pattern: /[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}/gi,
    isAllowed: (match) => EXAMPLE_DOMAINS.test(match)
  },
  {
    name: 'github-profile',
    pattern: /github\.com\/([a-z0-9][a-z0-9-]*)/gi,
    isAllowed: (_match, owner) => ALLOWED_GITHUB_OWNERS.has(owner.toLowerCase())
  },
  {
    name: 'social-profile',
    pattern:
      /(linkedin\.com|vk\.com|instagram\.com|facebook\.com|hh\.ru)\/[a-z0-9_./-]+/gi
  },
  {
    name: 'service-phrase',
    pattern:
      /(тестов(ое|ого|ому|ым|ом)(\s|\\n)+задани[а-я]*|в(\s|\\n)+тестовом(?![а-яё]))/gi
  }
];

export const isInScope = (path) => {
  const normalized = path.split(sep).join('/').replace(/^\.\//, '');

  if (SKIPPED_EXTENSIONS.has(extname(normalized).toLowerCase())) return false;

  return (
    SCOPE_FILES.includes(normalized) ||
    SCOPE_DIRS.some((dir) => normalized.startsWith(dir))
  );
};

export const scanText = (text) => {
  const issues = [];

  RULES.forEach(({ name, pattern, isAllowed }) => {
    for (const found of text.matchAll(pattern)) {
      if (isAllowed?.(found[0], found[1] ?? '')) continue;

      issues.push({
        rule: name,
        line: text.slice(0, found.index).split('\n').length,
        match: found[0].replace(/\s+/g, ' ').slice(0, 40)
      });
    }
  });

  return issues.sort((a, b) => a.line - b.line);
};

const listTrackedFiles = () =>
  execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8' }
  )
    .split('\0')
    .filter(Boolean);

const checkCommits = () => {
  if (!existsSync(COMMITS_FILE)) return 0;

  let problems;

  try {
    problems = validateCommits(JSON.parse(readFileSync(COMMITS_FILE, 'utf8')));
  } catch {
    problems = [`${COMMITS_FILE}: не читается как JSON`];
  }

  problems.forEach((problem) => console.error(problem));

  return problems.length;
};

const run = (files) => {
  const targets = files.filter((file) => isInScope(file) && existsSync(file));
  let total = 0;

  targets.forEach((file) => {
    const issues = scanText(readFileSync(file, 'utf8'));

    issues.forEach((issue) => {
      total += 1;
      console.error(`${file}:${issue.line} [${issue.rule}] ${issue.match}`);
    });
  });

  const normalized = files.map((file) => file.split(sep).join('/'));

  if (normalized.includes(COMMITS_FILE)) total += checkCommits();

  if (total > 0) {
    console.error(`check:privacy: найдено совпадений: ${total}`);
    process.exit(1);
  }

  process.stdout
    .write(`check:privacy: файлов проверено: ${targets.length}, чисто
`);
};

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const args = process.argv.slice(2);

  run(args.length > 0 ? args : listTrackedFiles());
}
