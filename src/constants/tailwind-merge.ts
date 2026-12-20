export const THEME_TOKENS = {
  text: [
    'caption',
    'button',
    'body',
    'lead',
    'h1',
    'h2',
    'h3',
    'display',
    'giant',
    'item',
    'marquee',
    'metric',
    'field'
  ],
  shadow: [
    'hard',
    'hard-lift',
    'hard-echo',
    'hard-echo-lift',
    'edge',
    'annotation',
    'annotation-sm',
    'field-ring',
    'sheet',
    'scan'
  ],
  radius: ['sm', 'md', 'lg', 'pill'],
  ease: ['field', 'base', 'hard', 'reveal', 'spring'],
  animate: [
    'scan',
    'enter',
    'enter-x',
    'sheet-in',
    'sheet-out',
    'dim-in',
    'glass-out',
    'row',
    'run',
    'spin-slow',
    'stripes'
  ],
  container: ['lead'],
  tracking: ['heading', 'display', 'eyebrow'],
  font: ['heading', 'body', 'mono']
} as const;

export const CUSTOM_TRANSITIONS = [
  'transition-lift',
  'transition-swap',
  'transition-field',
  'transition-pop'
] as const;
