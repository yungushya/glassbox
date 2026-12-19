import { describe, expect, it } from 'vitest';

import type { IStackItem } from '@/types/stack.types';

import {
  STACK_GROUPS,
  STACK_IGNORED_PACKAGES,
  STACK_ITEMS
} from '@/data/stack';

import {
  buildStackRows,
  cleanVersion,
  findUncoveredPackages
} from '@/modules/stack/lib/buildStackRows';
import type { IPackageManifest } from '@/modules/stack/types/stack.types';

import manifest from '../../../../package.json';

const item = (patch: Partial<IStackItem>): IStackItem => ({
  id: 'x',
  group: 'g',
  name: 'X',
  pkg: 'x',
  covers: [],
  where: 'stack.items.next.where',
  why: 'stack.items.next.why',
  ...patch
});

describe('cleanVersion', () => {
  it('strips range prefixes', () => {
    expect(cleanVersion('^1.2.3')).toBe('1.2.3');
    expect(cleanVersion('~4.5.6')).toBe('4.5.6');
    expect(cleanVersion('7.0.0')).toBe('7.0.0');
  });
});

describe('buildStackRows', () => {
  const pkg: IPackageManifest = {
    dependencies: { x: '^1.0.0' },
    devDependencies: { y: '2.0.0' },
    packageManager: 'pnpm@10.1.2'
  };

  it('reads versions from dependencies and devDependencies', () => {
    const rows = buildStackRows(
      [item({ id: 'a', pkg: 'x' }), item({ id: 'b', pkg: 'y' })],
      pkg
    );

    expect(rows.map((row) => row.version)).toEqual(['1.0.0', '2.0.0']);
  });

  it('reads pnpm version from packageManager', () => {
    const rows = buildStackRows(
      [item({ id: 'pnpm', name: 'pnpm', pkg: null })],
      pkg
    );

    expect(rows[0]?.version).toBe('10.1.2');
  });

  it('throws for a package missing in the manifest', () => {
    expect(() => buildStackRows([item({ pkg: 'missing' })], pkg)).toThrow(
      /missing/
    );
  });
});

describe('findUncoveredPackages', () => {
  it('lists dependencies that no item covers or ignores', () => {
    const result = findUncoveredPackages(
      [item({ pkg: 'x', covers: ['z'] })],
      { dependencies: { x: '1', z: '1', w: '1' } },
      []
    );

    expect(result).toEqual(['w']);
  });
});

describe('real stack list', () => {
  const real = manifest as IPackageManifest;
  const known = new Set([
    ...Object.keys(real.dependencies ?? {}),
    ...Object.keys(real.devDependencies ?? {})
  ]);

  it('mentions only packages that exist in package.json', () => {
    const mentioned = STACK_ITEMS.flatMap((entry) => [
      ...(entry.pkg ? [entry.pkg] : []),
      ...entry.covers
    ]);

    expect(mentioned.filter((name) => !known.has(name))).toEqual([]);
  });

  it('covers every package from package.json or ignores it explicitly', () => {
    expect(
      findUncoveredPackages(STACK_ITEMS, real, STACK_IGNORED_PACKAGES)
    ).toEqual([]);
  });

  it('has unique ids and known groups', () => {
    const ids = STACK_ITEMS.map((entry) => entry.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(
      STACK_ITEMS.every((entry) =>
        (STACK_GROUPS as readonly string[]).includes(entry.group)
      )
    ).toBe(true);
  });

  it('takes the pnpm version from packageManager', () => {
    const rows = buildStackRows(STACK_ITEMS, real);
    const pnpm = rows.find((row) => row.id === 'pnpm');

    expect(pnpm?.version).toBe(
      real.packageManager?.replace(/^pnpm@/, '') ?? null
    );
  });
});
