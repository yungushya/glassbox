import { scanText } from './check-privacy.mjs';

export const COMMIT_TYPES = [
  'feat',
  'fix',
  'test',
  'docs',
  'refactor',
  'chore',
  'style',
  'perf',
  'ci',
  'revert'
];

export const FIELD_SEPARATOR = '\u001f';

const HASH_PATTERN = /^[0-9a-f]{7}$/;
const TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
const SCOPE_PATTERN = /^[a-z0-9][a-z0-9-]{0,29}$/;
const HEADER_PATTERN = /^([a-z]+)(?:\(([^)]*)\))?(!)?:\s+(.+)$/;
const MAX_SUBJECT = 100;
const ALLOWED_KEYS = new Set(['hash', 'time', 'type', 'scope', 'subject']);
const EXTRA_STOP_PATTERNS = [
  /@/,
  /https?:\/\//i,
  /co-authored-by/i,
  /signed-off-by/i
];

export const isSafeText = (text, extraStopWords = []) => {
  if (!text) return false;
  if (EXTRA_STOP_PATTERNS.some((pattern) => pattern.test(text))) return false;
  if (scanText(text).length > 0) return false;

  const lower = text.toLowerCase();

  return !extraStopWords.some((word) => lower.includes(word));
};

const toUtc = (iso) => new Date(iso).toISOString().replace('.000Z', 'Z');

export const parseCommitLine = (line, extraStopWords = []) => {
  const [fullHash, time, rawSubject = ''] = line.split(FIELD_SEPARATOR);

  if (!fullHash || !time) return null;

  const hash = fullHash.trim().slice(0, 7).toLowerCase();

  if (!HASH_PATTERN.test(hash) || !TIME_PATTERN.test(time.trim())) return null;

  const subject = rawSubject.trim();
  const match = HEADER_PATTERN.exec(subject);
  const rawType = match?.[1] ?? '';
  const type = COMMIT_TYPES.includes(rawType) ? rawType : 'other';
  const rawScope = match?.[2]?.trim();
  const body = match ? (match[4] ?? '') : subject;

  const commit = { hash, time: toUtc(time.trim()), type };

  if (
    rawScope &&
    SCOPE_PATTERN.test(rawScope) &&
    isSafeText(rawScope, extraStopWords)
  ) {
    commit.scope = rawScope;
  }

  if (body.length <= MAX_SUBJECT && isSafeText(body, extraStopWords)) {
    commit.subject = body;
  }

  return commit;
};

export const parseCommitLog = (log, extraStopWords = []) =>
  log
    .split('\n')
    .map((line) => line.replace(/\r$/, ''))
    .filter(Boolean)
    .map((line) => parseCommitLine(line, extraStopWords))
    .filter((commit) => commit !== null);

export const validateCommits = (value) => {
  const problems = [];

  if (!Array.isArray(value)) return ['commits.json: ожидается массив'];

  value.forEach((item, index) => {
    const at = `commits.json[${index}]`;

    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      problems.push(`${at}: ожидается объект`);
      return;
    }

    for (const key of Object.keys(item)) {
      if (!ALLOWED_KEYS.has(key)) {
        problems.push(`${at}: недопустимое поле ${key}`);
      }
    }

    if (typeof item.hash !== 'string' || !HASH_PATTERN.test(item.hash)) {
      problems.push(`${at}: неверный hash`);
    }

    if (typeof item.time !== 'string' || !TIME_PATTERN.test(item.time)) {
      problems.push(`${at}: неверный time`);
    }

    if (item.type !== 'other' && !COMMIT_TYPES.includes(item.type)) {
      problems.push(`${at}: неверный type`);
    }

    if (
      item.scope !== undefined &&
      (typeof item.scope !== 'string' ||
        !SCOPE_PATTERN.test(item.scope) ||
        !isSafeText(item.scope))
    ) {
      problems.push(`${at}: неверный scope`);
    }

    if (
      item.subject !== undefined &&
      (typeof item.subject !== 'string' ||
        item.subject.length > MAX_SUBJECT ||
        !isSafeText(item.subject))
    ) {
      problems.push(`${at}: неверный subject`);
    }
  });

  return problems;
};
