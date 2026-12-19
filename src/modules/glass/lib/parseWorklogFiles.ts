import { parseWorklogEntry } from '@/modules/glass/lib/parseWorklog';
import type { IWorklogEntry } from '@/modules/glass/types/glass.types';

export interface IWorklogFile {
  name: string;
  content: string;
}

const parseJson = (content: string): unknown => {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
};

export function parseAllWorklogFiles(files: IWorklogFile[]): IWorklogEntry[] {
  return [...files]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((file) => parseWorklogEntry(parseJson(file.content)))
    .filter((entry): entry is IWorklogEntry => entry !== null);
}

export function parseWorklogFiles(files: IWorklogFile[]): IWorklogEntry[] {
  return parseAllWorklogFiles(files).filter(
    (entry) => entry.blockIds.length > 0
  );
}
