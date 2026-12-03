import { z } from 'zod';

import {
  ORDER_ERROR_CODES,
  ORDER_FORM_LIMITS,
  ORDER_TOPICS
} from '../constants/form';
import type { TOrderErrorCode } from '../types/order.types';

const required = (code: TOrderErrorCode) => ({ error: code, abort: true });

export const orderFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, required('nameRequired'))
    .min(ORDER_FORM_LIMITS.nameMin, required('nameShort'))
    .max(ORDER_FORM_LIMITS.nameMax, 'nameLong'),
  email: z
    .string()
    .trim()
    .min(1, required('emailRequired'))
    .pipe(z.email('emailInvalid')),
  topic: z
    .string()
    .min(1, required('topicRequired'))
    .pipe(z.enum(ORDER_TOPICS, 'topicRequired')),
  message: z
    .string()
    .trim()
    .min(1, required('messageRequired'))
    .min(ORDER_FORM_LIMITS.messageMin, required('messageShort'))
    .max(ORDER_FORM_LIMITS.messageMax, 'messageLong'),
  consent: z.boolean().refine((value) => value, 'consentRequired')
});

export type TOrderFormInput = z.input<typeof orderFormSchema>;

export type TOrderFormValues = z.output<typeof orderFormSchema>;

export const isOrderErrorCode = (value: unknown): value is TOrderErrorCode =>
  ORDER_ERROR_CODES.some((code) => code === value);
