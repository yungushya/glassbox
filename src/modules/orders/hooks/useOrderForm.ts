import { useEffect, useRef, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { useIntl } from '@/contexts/intl';

import { ORDER_FORM_LIMITS } from '../constants/form';
import {
  isOrderErrorCode,
  orderFormSchema,
  type TOrderFormInput,
  type TOrderFormValues
} from '../lib/orderFormSchema';

const DEFAULT_VALUES: TOrderFormInput = {
  name: '',
  email: '',
  topic: '',
  message: '',
  consent: false
};

const LIMIT_VALUES = {
  min: ORDER_FORM_LIMITS.nameMin,
  max: ORDER_FORM_LIMITS.nameMax,
  messageMin: ORDER_FORM_LIMITS.messageMin,
  messageMax: ORDER_FORM_LIMITS.messageMax
} as const;

export const useOrderForm = () => {
  const { t } = useIntl();
  const [submitted, setSubmitted] = useState<TOrderFormValues | null>(null);
  const shouldFocusNameRef = useRef(false);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting, submitCount }
  } = useForm<TOrderFormInput, unknown, TOrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    mode: 'onTouched',
    defaultValues: DEFAULT_VALUES
  });

  useEffect(() => {
    if (submitted || !shouldFocusNameRef.current) return;

    shouldFocusNameRef.current = false;
    setFocus('name');
  }, [submitted, setFocus]);

  const getError = (code: string | undefined) => {
    if (!isOrderErrorCode(code)) return undefined;

    const isMessage = code.startsWith('message');

    return t(`orders.form.errors.${code}`, {
      min: isMessage ? LIMIT_VALUES.messageMin : LIMIT_VALUES.min,
      max: isMessage ? LIMIT_VALUES.messageMax : LIMIT_VALUES.max
    });
  };

  const onSubmit = handleSubmit((values) => {
    setSubmitted(values);
  });

  const onRestart = () => {
    shouldFocusNameRef.current = true;
    reset(DEFAULT_VALUES);
    setSubmitted(null);
  };

  const errorCount = Object.keys(errors).length;

  return {
    register,
    errors,
    getError,
    onSubmit,
    onRestart,
    submitted,
    isSubmitting,
    errorCount,
    hasAttempted: submitCount > 0
  };
};
