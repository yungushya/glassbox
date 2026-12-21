export const readPaletteColor = (name: string) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(`--palette-${name}`)
    .trim();
