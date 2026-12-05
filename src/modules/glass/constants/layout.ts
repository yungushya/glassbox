export const XRAY_SELECTOR = '[data-xray-id]';

export const RESIZABLE_CONTENT_SELECTOR = 'svg, canvas, img, video';

export const CARD_GAP_PX = 16;

export const CARD_ESTIMATE_HEIGHT_PX = 320;

export const ATTACH_OFFSET_PX = 20;

export const LEADER_GAP_PX = 16;

export const LEADER_DOT_RADIUS_PX = 4;

export const XRAY_IGNORE_ATTRIBUTE = 'data-xray-ignore';

export const VISIBLE_BOX_TAGS = [
  'BUTTON',
  'A',
  'INPUT',
  'SELECT',
  'TEXTAREA',
  'IMG',
  'SVG',
  'VIDEO',
  'CANVAS',
  'TABLE'
] as const;
