import {
  ACTIVE_LINE_SHARE,
  HEADER_SELECTOR,
  RAIL_QUERY
} from '@/constants/header';

const isRailLayout = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia(RAIL_QUERY).matches;

export const getHeaderHeight = () => {
  if (isRailLayout()) return 0;

  return (
    document.querySelector<HTMLElement>(HEADER_SELECTOR)?.offsetHeight ?? 0
  );
};

export const getActiveLine = (
  headerHeight: number,
  viewportHeight: number,
  share = ACTIVE_LINE_SHARE
) => headerHeight + Math.round((viewportHeight - headerHeight) * share);
