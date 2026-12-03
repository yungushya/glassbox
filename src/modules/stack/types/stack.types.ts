import type { MessagePath } from '@/types/intl';

export interface IStackItem {
  id: string;
  group: string;
  name: string;
  pkg: string | null;
  covers: readonly string[];
  where: MessagePath;
  why: MessagePath;
}

export interface IPackageManifest {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  packageManager?: string;
}

export interface IStackRow {
  id: string;
  group: string;
  name: string;
  version: string | null;
  where: MessagePath;
  why: MessagePath;
}
