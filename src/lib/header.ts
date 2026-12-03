import { ACTIVE_LINE_SHARE, HEADER_SELECTOR } from '@/constants/header';

export const getHeaderHeight = () =>
  document.querySelector<HTMLElement>(HEADER_SELECTOR)?.offsetHeight ?? 0;

export const getActiveLine = (
  headerHeight: number,
  viewportHeight: number,
  share = ACTIVE_LINE_SHARE
) => headerHeight + Math.round((viewportHeight - headerHeight) * share);
