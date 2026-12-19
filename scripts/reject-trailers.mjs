import { readFileSync } from 'node:fs';

const FORBIDDEN = [/^\s*co-authored-by:/im, /generated with/i];
const message = readFileSync(process.argv[2] ?? '', 'utf8');

if (FORBIDDEN.some((pattern) => pattern.test(message))) {
  console.error(
    'commit message must not contain Co-Authored-By or "Generated with" lines'
  );
  process.exit(1);
}
