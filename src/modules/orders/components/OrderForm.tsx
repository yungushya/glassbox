'use client';

import { IntlText, useIntl } from '@/contexts/intl';

import {
  Button,
  Card,
  CheckboxField,
  Field,
  SelectField,
  TextareaField,
  Typography
} from '@/components/ui';

import { ORDER_FORM_LIMITS, ORDER_TOPICS } from '../constants/form';
import { useOrderForm } from '../hooks/useOrderForm';
import { OrderFormSuccess } from './OrderFormSuccess';

export const OrderForm = () => {
  const { t } = useIntl();
  const {
    register,
    errors,
    getError,
    onSubmit,
    onRestart,
    submitted,
    isSubmitting,
    errorCount,
    hasAttempted
  } = useOrderForm();

  if (submitted) {
    return (
      <OrderFormSuccess
        values={submitted}
        onRestart={onRestart}
      />
    );
  }

  return (
    <Card className='gap-6'>
      <form
        noValidate
        aria-label={t('orders.form.formLabel')}
        onSubmit={onSubmit}
        className='grid max-w-(--measure) gap-6'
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

        <SelectField
          label={t('orders.form.fields.topic.label')}
          hint={t('orders.form.fields.topic.hint')}
          error={getError(errors.topic?.message)}
          {...register('topic')}
        >
          <option value=''>{t('orders.form.fields.topic.placeholder')}</option>

          {ORDER_TOPICS.map((topic) => (
            <option
              key={topic}
              value={topic}
            >
              {t(`orders.form.topics.${topic}`)}
            </option>
          ))}
        </SelectField>

        <TextareaField
          label={t('orders.form.fields.message.label')}
          hint={t('orders.form.fields.message.hint', {
            min: ORDER_FORM_LIMITS.messageMin,
            max: ORDER_FORM_LIMITS.messageMax
          })}
          placeholder={t('orders.form.fields.message.placeholder')}
          rows={5}
          error={getError(errors.message?.message)}
          {...register('message')}
        />

        <CheckboxField
          label={t('orders.form.fields.consent.label')}
          error={getError(errors.consent?.message)}
          {...register('consent')}
        />

        <div className='grid gap-3'>
          <Typography
            variant='caption'
            tone='error'
            role='status'
            aria-live='polite'
          >
            {hasAttempted && errorCount > 0 && (
              <IntlText
                path='orders.form.summary'
                values={{ count: errorCount }}
              />
            )}
          </Typography>

          <div>
            <Button
              type='submit'
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              <IntlText
                path={
                  isSubmitting ? 'orders.form.submitting' : 'orders.form.submit'
                }
              />
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
};
