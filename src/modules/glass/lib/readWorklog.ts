import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import type { IWorklogEntry } from '@/modules/glass/types/glass.types';

import { parseWorklogFiles } from './parseWorklogFiles';

import 'server-only';

const WORKLOG_DIR = 'worklog';

export async function readWorklogEntries(): Promise<IWorklogEntry[]> {
  const dir = path.join(process.cwd(), WORKLOG_DIR);
  const names = (await readdir(dir)).filter((name) => name.endsWith('.json'));
  const files = await Promise.all(
    names.map(async (name) => ({
      name,
      content: await readFile(path.join(dir, name), 'utf8')
    }))
  );

  return parseWorklogFiles(files);
}
