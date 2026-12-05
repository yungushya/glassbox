import type { IStackItem } from '@/types/stack.types';

import type {
  IPackageManifest,
  IStackRow
} from '@/modules/stack/types/stack.types';

const PNPM_PREFIX = 'pnpm@';
const RANGE_PREFIX = /^[\^~]/;
const PNPM_ID = 'pnpm';

export const cleanVersion = (range: string) => range.replace(RANGE_PREFIX, '');

const allDependencies = (manifest: IPackageManifest) => ({
  ...manifest.dependencies,
  ...manifest.devDependencies
});

const readVersion = (item: IStackItem, manifest: IPackageManifest) => {
  if (item.id === PNPM_ID) {
    const manager = manifest.packageManager;

    return manager?.startsWith(PNPM_PREFIX)
      ? manager.slice(PNPM_PREFIX.length)
      : null;
  }

  if (!item.pkg) return null;

  const range = allDependencies(manifest)[item.pkg];

  if (!range) throw new Error(`Package ${item.pkg} is not in package.json`);

  return cleanVersion(range);
};

export function buildStackRows(
  items: readonly IStackItem[],
  manifest: IPackageManifest
): IStackRow[] {
  return items.map((item) => ({
    id: item.id,
    group: item.group,
    name: item.name,
    version: readVersion(item, manifest),
    where: item.where,
    why: item.why
  }));
}

export function findUncoveredPackages(
  items: readonly IStackItem[],
  manifest: IPackageManifest,
  ignored: readonly string[]
): string[] {
  const covered = new Set<string>(ignored);

  for (const item of items) {
    if (item.pkg) covered.add(item.pkg);
    for (const name of item.covers) covered.add(name);
  }

  return Object.keys(allDependencies(manifest)).filter(
    (name) => !covered.has(name)
  );
}
