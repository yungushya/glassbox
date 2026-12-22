const FALLBACK_MS = 3000;

const readers = new Map<string, () => unknown>();

let snapshot: Record<string, unknown> | null = null;
let scrollTop = 0;
let fallbackTimer = 0;

export const isLocaleSwitching = () => snapshot !== null;

export const registerLocaleState = (key: string, read: () => unknown) => {
  readers.set(key, read);

  return () => {
    if (readers.get(key) === read) readers.delete(key);
  };
};

export const readLocaleState = <T>(key: string): T | undefined =>
  snapshot ? (snapshot[key] as T | undefined) : undefined;

export const endLocaleSwitch = () => {
  window.clearTimeout(fallbackTimer);
  snapshot = null;
};

export const beginLocaleSwitch = () => {
  window.clearTimeout(fallbackTimer);
  snapshot = {};
  scrollTop = window.scrollY;
  readers.forEach((read, key) => {
    if (snapshot) snapshot[key] = read();
  });
  fallbackTimer = window.setTimeout(endLocaleSwitch, FALLBACK_MS);
};

export const getLocaleSwitchScroll = () => scrollTop;
