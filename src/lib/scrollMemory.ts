const STORAGE_KEY = 'glassbox:scroll';

const positions = new Map<string, number>();

let isHydrated = false;

const hydrate = () => {
  if (isHydrated || typeof window === 'undefined') return;

  isHydrated = true;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);

    if (!raw) return;

    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) return;

    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        positions.set(key, value);
      }
    }
  } catch {
    positions.clear();
  }
};

const persist = () => {
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(Object.fromEntries(positions))
    );
  } catch {
    return;
  }
};

export const getRouteKey = (
  location: Pick<Location, 'pathname' | 'search'>
): string => `${location.pathname}${location.search}`;

export const saveScrollPosition = (key: string, top: number) => {
  hydrate();
  positions.set(key, Math.max(0, Math.round(top)));
  persist();
};

export const readScrollPosition = (key: string): number | null => {
  hydrate();

  return positions.get(key) ?? null;
};

export const resetScrollMemory = () => {
  positions.clear();
  isHydrated = true;
};
