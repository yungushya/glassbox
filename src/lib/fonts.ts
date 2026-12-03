import { Handjet, Overpass, Overpass_Mono } from 'next/font/google';

const handjet = Handjet({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-handjet'
});

const overpass = Overpass({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-overpass'
});

const overpassMono = Overpass_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-overpass-mono'
});

export const FONT_VARIABLES = [
  handjet.variable,
  overpass.variable,
  overpassMono.variable
].join(' ');
