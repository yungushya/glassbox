import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

import {
  FIELD_SEPARATOR,
  parseCommitLog,
  validateCommits
} from './commits-lib.mjs';

const OUTPUT = 'src/data/commits.json';

const git = (args) => execFileSync('git', args, { encoding: 'utf8' });

const log = git(['log', '--reverse', `--format=%H${FIELD_SEPARATOR}%cI`]);

const commits = parseCommitLog(log);
const problems = validateCommits(commits);

if (problems.length > 0) {
  problems.forEach((problem) => console.error(problem));
  process.exit(1);
}

writeFileSync(OUTPUT, `${JSON.stringify(commits, null, 2)}\n`);

process.stdout.write(`gen:commits: записано ${commits.length}, ${OUTPUT}\n`);
