import type { TMessagePath } from '@/types/intl';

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
  where: TMessagePath;
  why: TMessagePath;
}
