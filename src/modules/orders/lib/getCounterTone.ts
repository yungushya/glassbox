import {
  MESSAGE_WARN_RATIO,
  ORDER_FORM_LIMITS
} from '@/modules/orders/constants/form';

export const getCounterTone = (
  length: number
): 'muted' | 'accent' | 'error' => {
  if (length >= ORDER_FORM_LIMITS.messageMax) return 'error';

  if (length >= ORDER_FORM_LIMITS.messageMax * MESSAGE_WARN_RATIO) {
    return 'accent';
  }

  return 'muted';
};
