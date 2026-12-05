import type { TMessagePath } from '@/types/intl';

export const SECTION_IDS = [
  'design-start',
  'design-tokens',
  'design-type',
  'design-ui',
  'design-glass'
] as const;

export const SECTION_NAMES = {
  'design-start': 'design.sections.start',
  'design-tokens': 'design.sections.tokens',
  'design-type': 'design.sections.type',
  'design-ui': 'design.sections.ui',
  'design-glass': 'design.sections.glass'
} as const satisfies Record<(typeof SECTION_IDS)[number], TMessagePath>;

export const COLOR_SWATCHES = [
  { name: 'bg', label: 'design.colors.bg', className: 'bg-bg' },
  { name: 'surface', label: 'design.colors.surface', className: 'bg-surface' },
  { name: 'raised', label: 'design.colors.raised', className: 'bg-raised' },
  { name: 'text', label: 'design.colors.text', className: 'bg-text' },
  { name: 'muted', label: 'design.colors.muted', className: 'bg-muted' },
  { name: 'border', label: 'design.colors.border', className: 'bg-border' },
  {
    name: 'border-strong',
    label: 'design.colors.borderStrong',
    className: 'bg-border-strong'
  },
  { name: 'accent', label: 'design.colors.accent', className: 'bg-accent' },
  {
    name: 'accent-text',
    label: 'design.colors.accentText',
    className: 'bg-accent-text'
  },
  {
    name: 'accent-fill',
    label: 'design.colors.accentFill',
    className: 'bg-accent-fill'
  },
  { name: 'error', label: 'design.colors.error', className: 'bg-error' },
  { name: 'inverse', label: 'design.colors.inverse', className: 'bg-inverse' },
  {
    name: 'accepted',
    label: 'design.colors.accepted',
    className: 'bg-accepted'
  },
  { name: 'fixed', label: 'design.colors.fixed', className: 'bg-fixed' },
  {
    name: 'rewritten',
    label: 'design.colors.rewritten',
    className: 'bg-rewritten'
  }
] as const satisfies readonly {
  name: string;
  label: TMessagePath;
  className: string;
}[];

export const SPACING_STEPS = [
  { px: 4, className: 'w-1' },
  { px: 8, className: 'w-2' },
  { px: 12, className: 'w-3' },
  { px: 16, className: 'w-4' },
  { px: 24, className: 'w-6' },
  { px: 32, className: 'w-8' },
  { px: 48, className: 'w-12' },
  { px: 64, className: 'w-16' }
] as const;

export const RADII = [
  { name: 'sm', className: 'rounded-sm' },
  { name: 'md', className: 'rounded-md' },
  { name: 'pill', className: 'rounded-pill' }
] as const;

export const SHADOWS = [
  { name: 'hard', className: 'shadow-hard' },
  { name: 'hard-echo', className: 'shadow-hard-echo' },
  { name: 'annotation', className: 'shadow-annotation' },
  { name: 'edge', className: 'shadow-edge' }
] as const;

export const TYPE_SAMPLES = [
  { variant: 'h1', text: 'design.type.h1' },
  { variant: 'h2', text: 'design.type.h2' },
  { variant: 'h3', text: 'design.type.h3' },
  { variant: 'lead', text: 'design.type.lead' },
  { variant: 'body', text: 'design.type.body' },
  { variant: 'caption', text: 'design.type.caption' },
  { variant: 'eyebrow', text: 'design.type.eyebrow' }
] as const satisfies readonly { variant: string; text: TMessagePath }[];

export const STATUSES = ['accepted', 'fixed', 'rewritten'] as const;
