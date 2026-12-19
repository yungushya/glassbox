export const THEME_TOKENS = {
  text: ['caption', 'button', 'body', 'lead', 'h1', 'h2', 'h3'],
  shadow: [
    'hard',
    'hard-lift',
    'hard-echo',
    'hard-echo-lift',
    'edge',
    'annotation',
    'scan'
  ],
  radius: ['sm', 'md', 'pill'],
  ease: ['base', 'hard', 'reveal', 'spring'],
  animate: [
    'scan',
    'enter',
    'enter-x',
    'sheet-in',
    'sheet-out',
    'dim-in',
    'glass-out',
    'row'
  ],
  container: ['lead'],
  tracking: ['heading', 'eyebrow'],
  font: ['heading', 'body', 'mono']
} as const;

export const CUSTOM_TRANSITIONS = [
  'transition-lift',
  'transition-swap'
] as const;
