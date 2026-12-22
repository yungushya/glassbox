import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { useIntl } from '@/contexts/intl';

import { readLocaleState } from '@/lib/localeSwitch';

import { useLocaleState } from '@/hooks/useLocaleState';

import { ORDER_FORM_LIMITS } from '@/modules/orders/constants/form';
import { getCounterTone } from '@/modules/orders/lib/getCounterTone';
import {
  isOrderErrorCode,
  orderFormSchema,
  type TOrderFormInput,
  type TOrderFormValues
} from '@/modules/orders/lib/orderFormSchema';

const DEFAULT_VALUES: TOrderFormInput = {
  name: '',
  email: '',
  topic: '',
  message: '',
  consent: false
};

interface IFormMemory {
  values: TOrderFormInput;
  submitted: TOrderFormValues | null;
}

const FORM_STATE_KEY = 'order-form';

const TOAST_ID = 'order-sent';

const LIMIT_VALUES = {
  min: ORDER_FORM_LIMITS.nameMin,
  max: ORDER_FORM_LIMITS.nameMax,
  messageMax: ORDER_FORM_LIMITS.messageMax
} as const;

export const useOrderForm = () => {
  const { t } = useIntl();
  const [memory] = useState(() => readLocaleState<IFormMemory>(FORM_STATE_KEY));
  const [submitted, setSubmitted] = useState<TOrderFormValues | null>(
    memory?.submitted ?? null
  );
  const shouldFocusNameRef = useRef(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting, submitCount }
  } = useForm<TOrderFormInput, unknown, TOrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    mode: 'onTouched',
    defaultValues: memory?.values ?? DEFAULT_VALUES
  });

  const message = useWatch({ control, name: 'message' });
  const values = useWatch({ control });

  useLocaleState(FORM_STATE_KEY, { values, submitted });

  useEffect(() => {
    if (submitted || !shouldFocusNameRef.current) return;

    shouldFocusNameRef.current = false;
    setFocus('name');
  }, [submitted, setFocus]);

  const getError = (code: string | undefined) => {
    if (!isOrderErrorCode(code)) return undefined;

    const isMessage = code.startsWith('message');

    return t(`orders.form.errors.${code}`, {
      min: LIMIT_VALUES.min,
      max: isMessage ? LIMIT_VALUES.messageMax : LIMIT_VALUES.max
    });
  };

  const onSubmit = handleSubmit((values) => {
    setSubmitted(values);
    toast.success(t('orders.form.toast.sent'), { id: TOAST_ID });
  });

  const onRestart = () => {
    shouldFocusNameRef.current = true;
    reset(DEFAULT_VALUES);
    setSubmitted(null);
  };

  const errorCount = Object.keys(errors).length;

  return {
    register,
    control,
    errors,
    getError,
    onSubmit,
    onRestart,
    submitted,
    isSubmitting,
    errorCount,
    messageLength: message.length,
    counterTone: getCounterTone(message.length),
    hasAttempted: submitCount > 0
  };
};
