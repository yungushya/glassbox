import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const INK = '#0a0c24';
const COBALT = '#2236ff';
const LIME = '#d6ff3a';

const tile = (radius) =>
  `<rect width="64" height="64" rx="${radius}" fill="${LIME}"/>`;

const mark = (transform = '') =>
  `<g${transform ? ` transform="${transform}"` : ''}>` +
  `<path class="glass" d="M32 11 50 21.500 32 32 14 21.500z" fill="#fff" opacity=".55"/>` +
  `<path class="edges" d="M14 21.500 32 32l18-10.500M32 32v21" fill="none" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round" opacity=".5"/>` +
  `<path class="cube" d="M32 11 50 21.500v21L32 53 14 42.500v-21z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
  `<path class="ticks" d="M8 11.500v-3h3M56 11.500v-3h-3M8 52.500v3h3M56 52.500v3h-3" fill="none" stroke="${INK}" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<rect class="band" x="4" y="29" width="56" height="7" rx="3.500" fill="${COBALT}"/>` +
  `<rect class="hairline" x="4" y="31.800" width="56" height="1.400" fill="#fff"/>` +
  `</g>`;

const svg = (radius, transform) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${tile(radius)}${mark(transform)}</svg>`;

const adaptive = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
  `<style>@media (max-width:40px){.glass,.edges,.ticks,.hairline{display:none}.cube{stroke-width:5.500}.band{y:28;height:9}}</style>` +
  `${tile(18)}${mark()}</svg>`;

const FULL = adaptive();
const SQUARE = svg(0);
const MASKABLE = svg(0, 'translate(32 32) scale(.78) translate(-32 -32)');

const render = async (browser, source, size) => {
  const page = await browser.newPage({
    viewport: { width: size, height: size }
  });

  await page.setContent(
    `<body style="margin:0"><img src="data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}" width="${size}" height="${size}" style="display:block"></body>`
  );
  await page.waitForLoadState('load');
  const png = await page.screenshot({ omitBackground: true });

  await page.close();

  return png;
};

const buildIco = (images) => {
  const header = Buffer.alloc(6);

  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);

    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;

    return entry;
  });

  return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)]);
};

mkdirSync('src/app', { recursive: true });
writeFileSync('src/app/icon.svg', `${FULL}\n`);

const browser = await chromium.launch();

writeFileSync(
  'src/app/favicon.ico',
  buildIco(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({
        size,
        png: await render(browser, FULL, size)
      }))
    )
  )
);
writeFileSync('src/app/apple-icon.png', await render(browser, SQUARE, 180));
writeFileSync('public/icon-192.png', await render(browser, FULL, 192));
writeFileSync('public/icon-512.png', await render(browser, FULL, 512));
writeFileSync(
  'public/icon-maskable-512.png',
  await render(browser, MASKABLE, 512)
);

await browser.close();
