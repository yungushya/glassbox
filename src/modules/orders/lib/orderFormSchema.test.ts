import { describe, expect, it } from 'vitest';

import { ORDER_FORM_LIMITS } from '@/modules/orders/constants/form';
import {
  isOrderErrorCode,
  orderFormSchema
} from '@/modules/orders/lib/orderFormSchema';

const VALID = {
  name: 'Анна Петрова',
  email: 'anna@example.com',
  topic: 'site',
  message: 'Нужен сайт для небольшой студии, пять страниц.',
  consent: true
};

const messagesFor = (input: object) => {
  const result = orderFormSchema.safeParse({ ...VALID, ...input });

  if (result.success) return [];

  return result.error.issues.map((issue) => issue.message);
};

describe('orderFormSchema', () => {
  it('accepts a complete form', () => {
    expect(orderFormSchema.safeParse(VALID).success).toBe(true);
  });

  it('trims text fields', () => {
    const result = orderFormSchema.parse({
      ...VALID,
      name: '  Анна  ',
      email: ' anna@example.com '
    });

    expect(result.name).toBe('Анна');
    expect(result.email).toBe('anna@example.com');
  });

  it('asks for the name and rejects a one-letter name', () => {
    expect(messagesFor({ name: '   ' })).toEqual(['nameRequired']);
    expect(messagesFor({ name: 'А' })).toEqual(['nameShort']);
  });

  it('rejects a name above the limit', () => {
    expect(
      messagesFor({ name: 'а'.repeat(ORDER_FORM_LIMITS.nameMax + 1) })
    ).toEqual(['nameLong']);
  });

  it('asks for the email and rejects a malformed one', () => {
    expect(messagesFor({ email: '' })).toEqual(['emailRequired']);
    expect(messagesFor({ email: 'anna@' })).toEqual(['emailInvalid']);
    expect(messagesFor({ email: 'anna.example.com' })).toEqual([
      'emailInvalid'
    ]);
  });

  it('requires a topic from the list', () => {
    expect(messagesFor({ topic: '' })).toEqual(['topicRequired']);
    expect(messagesFor({ topic: 'unknown' })).toEqual(['topicRequired']);
  });

  it('treats the message as optional and limits its length', () => {
    expect(messagesFor({ message: '' })).toEqual([]);
    expect(messagesFor({ message: '   ' })).toEqual([]);
    expect(messagesFor({ message: 'Коротко' })).toEqual([]);
    expect(
      messagesFor({ message: 'а'.repeat(ORDER_FORM_LIMITS.messageMax + 1) })
    ).toEqual(['messageLong']);
  });

  it('requires consent', () => {
    expect(messagesFor({ consent: false })).toEqual(['consentRequired']);
  });

  it('reports every broken field at once', () => {
    const result = orderFormSchema.safeParse({
      name: '',
      email: '',
      topic: '',
      message: '',
      consent: false
    });

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.map((issue) => issue.path.join('.')).sort()
    ).toEqual(['consent', 'email', 'name', 'topic']);
  });
});

describe('isOrderErrorCode', () => {
  it('recognises schema codes only', () => {
    expect(isOrderErrorCode('nameShort')).toBe(true);
    expect(isOrderErrorCode('Required')).toBe(false);
    expect(isOrderErrorCode(undefined)).toBe(false);
  });
});
