export const FIELD_SEPARATOR = '\u001f';

const HASH_PATTERN = /^[0-9a-f]{7}$/;
const TIME_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
const ALLOWED_KEYS = new Set(['hash', 'time']);

const toUtc = (iso) => new Date(iso).toISOString().replace('.000Z', 'Z');

export const parseCommitLine = (line) => {
  const [fullHash, time] = line.split(FIELD_SEPARATOR);

  if (!fullHash || !time) return null;

  const hash = fullHash.trim().slice(0, 7).toLowerCase();

  if (!HASH_PATTERN.test(hash) || !TIME_PATTERN.test(time.trim())) return null;

  return { hash, time: toUtc(time.trim()) };
};

export const parseCommitLog = (log) =>
  log
    .split('\n')
    .map((line) => line.replace(/\r$/, ''))
    .filter(Boolean)
    .map(parseCommitLine)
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
  });

  return problems;
};
