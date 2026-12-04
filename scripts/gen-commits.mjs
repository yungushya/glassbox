import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

import {
  FIELD_SEPARATOR,
  parseCommitLog,
  validateCommits
} from './commits-lib.mjs';

const OUTPUT = 'src/data/commits.json';
const MIN_STOP_WORD = 4;

const git = (args) => execFileSync('git', args, { encoding: 'utf8' });

const readIdentityWords = () => {
  const values = [];

  for (const key of ['user.name', 'user.email']) {
    try {
      values.push(git(['config', key]).trim());
    } catch {
      continue;
    }
  }

  const words = values
    .flatMap((value) => value.toLowerCase().split(/[\s@.]+/))
    .filter((word) => word.length >= MIN_STOP_WORD);

  return [...new Set(words)];
};

const log = git([
  'log',
  '--reverse',
  `--format=%H${FIELD_SEPARATOR}%cI${FIELD_SEPARATOR}%s`
]);

const commits = parseCommitLog(log, readIdentityWords());
const problems = validateCommits(commits);

if (problems.length > 0) {
  problems.forEach((problem) => console.error(problem));
  process.exit(1);
}

writeFileSync(OUTPUT, `${JSON.stringify(commits, null, 2)}\n`);

const withSubject = commits.filter((commit) => commit.subject).length;

process.stdout.write(
  `gen:commits: записано ${commits.length}, с темой ${withSubject}, ${OUTPUT}\n`
);
