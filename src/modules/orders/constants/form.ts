export const ORDER_TOPICS = ['site', 'app', 'redesign', 'other'] as const;

export const ORDER_FORM_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  messageMax: 1000
} as const;

export const MESSAGE_WARN_RATIO = 0.9;

export const ORDER_ERROR_CODES = [
  'nameRequired',
  'nameShort',
  'nameLong',
  'emailRequired',
  'emailInvalid',
  'topicRequired',
  'messageLong',
  'consentRequired'
] as const;
