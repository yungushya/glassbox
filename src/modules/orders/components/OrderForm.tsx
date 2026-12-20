'use client';

import { Controller } from 'react-hook-form';

import { IntlText, useIntl } from '@/contexts/intl';

import { useHeldValue } from '@/hooks/useHeldValue';

import { OrderFormSuccess } from '@/modules/orders/components/OrderFormSuccess';
import {
  ORDER_FORM_LIMITS,
  ORDER_TOPICS
} from '@/modules/orders/constants/form';
import { useOrderForm } from '@/modules/orders/hooks/useOrderForm';

import {
  Button,
  CheckboxField,
  Collapse,
  Field,
  SelectField,
  TextareaField,
  Typography
} from '@/components/ui';

export const OrderForm = () => {
  const { t } = useIntl();
  const {
    register,
    control,
    errors,
    getError,
    onSubmit,
    onRestart,
    submitted,
    isSubmitting,
    errorCount,
    hasAttempted,
    messageLength,
    counterTone
  } = useOrderForm();
  const isSummaryOpen = hasAttempted && errorCount > 0;
  const summaryCount = useHeldValue(isSummaryOpen ? errorCount : null);
  const topicOptions = ORDER_TOPICS.map((topic) => ({
    value: topic,
    label: t(`orders.form.topics.${topic}`)
  }));

  if (submitted) {
    return (
      <OrderFormSuccess
        values={submitted}
        onRestart={onRestart}
      />
    );
  }

  return (
    <form
      noValidate
      aria-label={t('orders.form.formLabel')}
      onSubmit={onSubmit}
      className='mt-2 grid max-w-4xl gap-form-row md:grid-cols-2 md:gap-x-form-col'
    >
      <Field
        label={t('orders.form.fields.name.label')}
        hint={t('orders.form.fields.name.hint')}
        placeholder={t('orders.form.fields.name.placeholder')}
        autoComplete='name'
        error={getError(errors.name?.message)}
        {...register('name')}
      />

      <Field
        type='email'
        label={t('orders.form.fields.email.label')}
        hint={t('orders.form.fields.email.hint')}
        placeholder={t('orders.form.fields.email.placeholder')}
        autoComplete='email'
        inputMode='email'
        error={getError(errors.email?.message)}
        {...register('email')}
      />

      <Controller
        control={control}
        name='topic'
        render={({ field }) => (
          <SelectField
            label={t('orders.form.fields.topic.label')}
            className='md:col-span-2'
            hint={t('orders.form.fields.topic.hint')}
            placeholder={t('orders.form.fields.topic.placeholder')}
            options={topicOptions}
            error={getError(errors.topic?.message)}
            name={field.name}
            value={field.value}
            ref={field.ref}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />

      <TextareaField
        label={t('orders.form.fields.message.label')}
        className='md:col-span-2'
        hint={t('orders.form.fields.message.hint')}
        counter={t('orders.form.fields.message.counter', {
          count: messageLength,
          max: ORDER_FORM_LIMITS.messageMax
        })}
        placeholder={t('orders.form.fields.message.placeholder')}
        counterTone={counterTone}
        maxLength={ORDER_FORM_LIMITS.messageMax}
        rows={5}
        error={getError(errors.message?.message)}
        {...register('message')}
      />

      <CheckboxField
        className='md:col-span-2'
        label={t('orders.form.fields.consent.label')}
        error={getError(errors.consent?.message)}
        {...register('consent')}
      />

      <div className='grid md:col-span-2'>
        <Collapse isOpen={isSummaryOpen}>
          <Typography
            variant='caption'
            tone='onError'
            className='mb-form-row w-fit rounded-pill bg-error px-3 py-0.5 font-medium'
            role='status'
          >
            {summaryCount !== null && (
              <IntlText
                path='orders.form.summary'
                values={{ count: summaryCount }}
              />
            )}
          </Typography>
        </Collapse>

        <div>
          <Button
            type='submit'
            disabled={isSubmitting}
          >
            <IntlText path='orders.form.submit' />
          </Button>
        </div>
      </div>
    </form>
  );
};
