const HEX_RADIX = 16;

export const packColor = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), HEX_RADIX);
  const g = parseInt(hex.slice(3, 5), HEX_RADIX);
  const b = parseInt(hex.slice(5, 7), HEX_RADIX);

  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};

export const readPaletteColor = (name: string) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(`--palette-${name}`)
    .trim();
