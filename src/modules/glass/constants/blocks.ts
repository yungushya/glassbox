import type { MessagePath } from '@/types/intl';

export const XRAY_IDS = {
  hero: 'hero',
  howOrder: 'how-order',
  howTry: 'how-try',
  howGlass: 'how-glass',
  designStart: 'design-start',
  designTokens: 'design-tokens',
  designType: 'design-type',
  designUi: 'design-ui',
  designGlass: 'design-glass'
} as const;

export const BLOCK_LABELS: Record<string, MessagePath> = {
  [XRAY_IDS.hero]: 'glass.blocks.hero',
  [XRAY_IDS.howOrder]: 'glass.blocks.howOrder',
  [XRAY_IDS.howTry]: 'glass.blocks.howTry',
  [XRAY_IDS.howGlass]: 'glass.blocks.howGlass',
  [XRAY_IDS.designStart]: 'glass.blocks.designStart',
  [XRAY_IDS.designTokens]: 'glass.blocks.designTokens',
  [XRAY_IDS.designType]: 'glass.blocks.designType',
  [XRAY_IDS.designUi]: 'glass.blocks.designUi',
  [XRAY_IDS.designGlass]: 'glass.blocks.designGlass'
};
