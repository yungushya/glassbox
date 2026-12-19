import { JetBrains_Mono, Jost, Unbounded } from 'next/font/google';

const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-unbounded'
});

const jost = Jost({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-jost'
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-jetbrains-mono'
});

export const FONT_VARIABLES = [
  unbounded.variable,
  jost.variable,
  jetbrainsMono.variable
].join(' ');
