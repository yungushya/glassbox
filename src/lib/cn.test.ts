import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/cn';

import { CUSTOM_TRANSITIONS, THEME_TOKENS } from '@/constants/tailwind-merge';

const css = readFileSync(join(process.cwd(), 'src/styles/globals.css'), 'utf8');

const BLOCK_END = `${String.fromCharCode(10)}}${String.fromCharCode(10)}`;

const sliceBlock = (start: string) => {
  const from = css.indexOf(start);

  if (from === -1) throw new Error(`${start} block not found`);

  return css.slice(from, css.indexOf(BLOCK_END, from));
};

const THEME_BLOCKS = [sliceBlock('@theme static'), sliceBlock('@theme inline')];

const readThemeNames = (namespace: string) => {
  const pattern = new RegExp(`^[ ]*--${namespace}-([a-z0-9-]+?):`, 'gm');

  return THEME_BLOCKS.flatMap((block) =>
    Array.from(block.matchAll(pattern)).map((match) => match[1] ?? '')
  ).filter((name) => name && !name.endsWith('-line-height'));
};

const readUtilityNames = (prefix: string) =>
  Array.from(
    css.matchAll(new RegExp(`^@utility (${prefix}-[a-z-]+)`, 'gm'))
  ).map((match) => match[1] ?? '');

describe('cn: font size tokens', () => {
  it('keeps a font size token next to a text color in either order', () => {
    expect(cn('text-caption', 'text-text')).toBe('text-caption text-text');
    expect(cn('text-text', 'text-caption')).toBe('text-text text-caption');
    expect(cn('text-h1', 'text-muted')).toBe('text-h1 text-muted');
  });

  it('keeps every font size token next to every kind of color class', () => {
    for (const size of ['caption', 'body', 'lead', 'h1', 'h2', 'h3']) {
      expect(cn(`text-${size}`, 'text-accent-text')).toBe(
        `text-${size} text-accent-text`
      );
      expect(cn(`text-${size}`, 'text-on-inverse')).toBe(
        `text-${size} text-on-inverse`
      );
    }
  });

  it('keeps size and color together under variants', () => {
    expect(
      cn('text-caption text-text', 'data-[active=true]:text-on-inverse')
    ).toBe('text-caption text-text data-[active=true]:text-on-inverse');
  });

  it('lets a later font size replace an earlier one', () => {
    expect(cn('text-caption', 'text-h2')).toBe('text-h2');
    expect(cn('text-body text-muted', 'text-lead')).toBe(
      'text-muted text-lead'
    );
  });

  it('lets a later color replace an earlier one and keeps the size', () => {
    expect(cn('text-caption text-text', 'text-muted')).toBe(
      'text-caption text-muted'
    );
  });

  it('lets a later font size drop an earlier line height', () => {
    expect(cn('leading-none', 'text-caption')).toBe('text-caption');
    expect(cn('text-caption', 'leading-none')).toBe(
      'text-caption leading-none'
    );
  });
});

describe('cn: custom theme tokens', () => {
  it('merges custom shadows with each other and with shadow-none', () => {
    expect(cn('shadow-hard', 'shadow-annotation')).toBe('shadow-annotation');
    expect(cn('shadow-hard-echo', 'shadow-none')).toBe('shadow-none');
    expect(cn('shadow-md', 'shadow-hard')).toBe('shadow-hard');
  });

  it('keeps a custom shadow next to a shadow color', () => {
    expect(cn('shadow-hard', 'shadow-accent')).toBe(
      'shadow-hard shadow-accent'
    );
  });

  it('merges custom radii', () => {
    expect(cn('rounded-md', 'rounded-pill')).toBe('rounded-pill');
    expect(cn('rounded-pill', 'rounded-sm')).toBe('rounded-sm');
  });

  it('merges custom easing curves and animations', () => {
    expect(cn('ease-base', 'ease-hard')).toBe('ease-hard');
    expect(cn('animate-scan', 'animate-enter')).toBe('animate-enter');
    expect(cn('animate-enter', 'animate-none')).toBe('animate-none');
  });

  it('merges the custom lead width and tracking', () => {
    expect(cn('max-w-lead', 'max-w-(--measure)')).toBe('max-w-(--measure)');
    expect(cn('max-w-lead', 'max-w-full')).toBe('max-w-full');
    expect(cn('tracking-tight', 'tracking-eyebrow')).toBe('tracking-eyebrow');
  });

  it('merges custom transition utilities with standard ones', () => {
    expect(cn('transition-colors', 'transition-lift')).toBe('transition-lift');
    expect(cn('transition-lift', 'transition-swap')).toBe('transition-swap');
  });

  it('keeps custom font families apart from font weights', () => {
    expect(cn('font-heading', 'font-bold')).toBe('font-heading font-bold');
    expect(cn('font-heading', 'font-mono')).toBe('font-mono');
  });
});

describe('cn: regular classes', () => {
  it('merges conflicting standard utilities as before', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('px-2 py-1', 'p-4')).toBe('p-4');
    expect(cn('bg-surface', 'bg-raised')).toBe('bg-raised');
    expect(cn('mt-2', 'mt-4')).toBe('mt-4');
  });

  it('keeps classes that do not conflict', () => {
    expect(cn('flex gap-2', 'items-center')).toBe('flex gap-2 items-center');
  });

  it('accepts conditional values like clsx', () => {
    expect(cn('p-2', false && 'p-4', undefined, { 'p-6': true })).toBe('p-6');
    expect(cn(['gap-1', ['gap-2']])).toBe('gap-2');
  });

  it('keeps different variants of the same utility', () => {
    expect(cn('hover:p-2', 'p-4')).toBe('hover:p-2 p-4');
  });
});

describe('cn: theme token registry', () => {
  it('lists every font size token from the theme', () => {
    expect([...THEME_TOKENS.text].sort()).toEqual(
      readThemeNames('text').sort()
    );
  });

  it('lists every custom shadow from the theme', () => {
    expect([...THEME_TOKENS.shadow].sort()).toEqual(
      readThemeNames('shadow').sort()
    );
  });

  it('lists every radius from the theme', () => {
    expect([...THEME_TOKENS.radius].sort()).toEqual(
      readThemeNames('radius').sort()
    );
  });

  it('lists every easing curve and animation from the theme', () => {
    expect([...THEME_TOKENS.ease].sort()).toEqual(
      readThemeNames('ease').sort()
    );
    expect([...THEME_TOKENS.animate].sort()).toEqual(
      readThemeNames('animate').sort()
    );
  });

  it('lists the custom container width, tracking and font families', () => {
    expect([...THEME_TOKENS.container].sort()).toEqual(
      readThemeNames('container').sort()
    );
    expect([...THEME_TOKENS.tracking].sort()).toEqual(
      readThemeNames('tracking').sort()
    );
    expect([...THEME_TOKENS.font].sort()).toEqual(
      readThemeNames('font').sort()
    );
  });

  it('lists every custom transition utility', () => {
    expect([...CUSTOM_TRANSITIONS].sort()).toEqual(
      readUtilityNames('transition').sort()
    );
  });

  it('lists every custom transition utility', () => {
    expect([...CUSTOM_TRANSITIONS].sort()).toEqual(
      readUtilityNames('transition').sort()
    );
  });
});
