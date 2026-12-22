import { useEffect, useRef } from 'react';

import { IntlText, useIntl } from '@/contexts/intl';

import { MORPH_CHECK, MORPH_CIRCLE } from '@/lib/morphShapes';

import type { TOrderFormValues } from '@/modules/orders/lib/orderFormSchema';

import { Button, Card, MorphShape, Typography } from '@/components/ui';

const SUCCESS_MORPH_SHAPES = [MORPH_CIRCLE, MORPH_CHECK] as const;

interface IOrderFormSuccessProps {
  values: TOrderFormValues;
  onRestart: () => void;
}

export const OrderFormSuccess = ({
  values,
  onRestart
}: IOrderFormSuccessProps) => {
  const { t } = useIntl();
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const rows = [
    { key: 'name', label: t('orders.form.review.name'), value: values.name },
    { key: 'email', label: t('orders.form.review.email'), value: values.email },
    {
      key: 'topic',
      label: t('orders.form.review.topic'),
      value: t(`orders.form.topics.${values.topic}`)
    },
    {
      key: 'message',
      label: t('orders.form.review.message'),
      value: values.message || t('orders.form.review.empty')
    }
  ];

  return (
    <Card
      aria-labelledby='order-form-success-title'
      data-testid='order-form-success'
      className='gap-6'
    >
      <Typography
        ref={titleRef}
        as='h3'
        variant='h3'
        id='order-form-success-title'
        tabIndex={-1}
        className='flex items-center gap-3'
      >
        <MorphShape
          shapes={SUCCESS_MORPH_SHAPES}
          holdMs={350}
          morphMs={900}
          className='w-9 shrink-0'
        />

        <IntlText path='orders.form.success.title' />
      </Typography>

      <Typography variant='body'>
        <IntlText path='orders.form.success.text' />
      </Typography>

      <dl className='m-0 grid gap-4'>
        {rows.map((row) => (
          <div
            key={row.key}
            className='grid gap-1 border-t border-border pt-4'
          >
            <Typography
              as='dt'
              variant='caption'
            >
              {row.label}
            </Typography>

            <Typography
              as='dd'
              variant='body'
              className='wrap-anywhere whitespace-pre-wrap'
            >
              {row.value}
            </Typography>
          </div>
        ))}
      </dl>

      <div>
        <Button
          variant='secondary'
          onClick={onRestart}
        >
          <IntlText path='orders.form.success.again' />
        </Button>
      </div>
    </Card>
  );
};
