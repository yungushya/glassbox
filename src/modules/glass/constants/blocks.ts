import type { MessagePath } from '@/types/intl';

export const XRAY_IDS = {
  hero: 'hero',
  howSteps: 'how-steps',
  designStart: 'design-start',
  designTokens: 'design-tokens',
  designType: 'design-type',
  designUi: 'design-ui',
  designGlass: 'design-glass'
} as const;

export const BLOCK_LABELS: Record<string, MessagePath> = {
  [XRAY_IDS.hero]: 'glass.blocks.hero',
  [XRAY_IDS.howSteps]: 'glass.blocks.howSteps',
  [XRAY_IDS.designStart]: 'glass.blocks.designStart',
  [XRAY_IDS.designTokens]: 'glass.blocks.designTokens',
  [XRAY_IDS.designType]: 'glass.blocks.designType',
  [XRAY_IDS.designUi]: 'glass.blocks.designUi',
  [XRAY_IDS.designGlass]: 'glass.blocks.designGlass'
};
