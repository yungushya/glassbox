export const ORDER_TOPICS = ['site', 'app', 'redesign', 'other'] as const;

export const ORDER_FORM_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  messageMin: 20,
  messageMax: 1000
} as const;

export const ORDER_ERROR_CODES = [
  'nameRequired',
  'nameShort',
  'nameLong',
  'emailRequired',
  'emailInvalid',
  'topicRequired',
  'messageRequired',
  'messageShort',
  'messageLong',
  'consentRequired'
] as const;
