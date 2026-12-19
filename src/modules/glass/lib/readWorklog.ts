import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import {
  parseAllWorklogFiles,
  parseWorklogFiles
} from '@/modules/glass/lib/parseWorklogFiles';
import type { IWorklogEntry } from '@/modules/glass/types/glass.types';

import 'server-only';

const WORKLOG_DIR = 'worklog';

const readFiles = async () => {
  const dir = path.join(process.cwd(), WORKLOG_DIR);
  const names = (await readdir(dir)).filter((name) => name.endsWith('.json'));

  return Promise.all(
    names.map(async (name) => ({
      name,
      content: await readFile(path.join(dir, name), 'utf8')
    }))
  );
};

export async function readWorklogEntries(): Promise<IWorklogEntry[]> {
  return parseWorklogFiles(await readFiles());
}

export async function readAllWorklogEntries(): Promise<IWorklogEntry[]> {
  return parseAllWorklogFiles(await readFiles());
}
