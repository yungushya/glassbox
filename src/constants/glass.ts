import { RAIL_WIDTH_PX } from '@/constants/header';

export const GLASS_CONTENT_MIN_PX = 1024;

export const GLASS_CARDS_MIN_PX = GLASS_CONTENT_MIN_PX + RAIL_WIDTH_PX;

export const DESKTOP_QUERY = `(min-width: ${GLASS_CARDS_MIN_PX}px)`;
