export const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled])';

export const getTrapTarget = <T>(
  items: readonly T[],
  active: unknown,
  isBackward: boolean
): T | null => {
  const first = items[0];
  const last = items[items.length - 1];

  if (!first || !last) return null;

  const index = items.findIndex((item) => item === active);

  if (index === -1) return isBackward ? last : first;
  if (isBackward && index === 0) return last;
  if (!isBackward && index === items.length - 1) return first;

  return null;
};
