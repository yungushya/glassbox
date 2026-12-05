import { useIntl } from '@/contexts/intl';

import { Button, Field, NativeSelectField } from '@/components/ui';

import { ORDER_TOPICS } from '../constants/form';
import { ORDER_STATUSES } from '../constants/table';
import type { IOrderTableState } from '../types/orderTable.types';

interface IOrderTableControlsProps {
  state: IOrderTableState;
  hasFilters: boolean;
  onQueryChange: (query: string) => void;
  onStatusChange: (status: IOrderTableState['status']) => void;
  onTopicChange: (topic: IOrderTableState['topic']) => void;
  onReset: () => void;
}

export const OrderTableControls = ({
  state,
  hasFilters,
  onQueryChange,
  onStatusChange,
  onTopicChange,
  onReset
}: IOrderTableControlsProps) => {
  const { t } = useIntl();

  return (
    <div
      role='search'
      aria-label={t('orders.table.controlsLabel')}
      className='grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]'
    >
      <Field
        type='search'
        label={t('orders.table.search.label')}
        hint={t('orders.table.search.hint')}
        placeholder={t('orders.table.search.placeholder')}
        autoComplete='off'
        value={state.query}
        onChange={(event) => onQueryChange(event.target.value)}
        className='sm:col-span-2 lg:col-span-1'
      />

      <NativeSelectField
        label={t('orders.table.filters.status')}
        value={state.status}
        onChange={(event) =>
          onStatusChange(
            ORDER_STATUSES.find((item) => item === event.target.value) ?? 'all'
          )
        }
      >
        <option value='all'>{t('orders.table.filters.all')}</option>

        {ORDER_STATUSES.map((status) => (
          <option
            key={status}
            value={status}
          >
            {t(`orders.table.status.${status}`)}
          </option>
        ))}
      </NativeSelectField>

      <NativeSelectField
        label={t('orders.table.filters.topic')}
        value={state.topic}
        onChange={(event) =>
          onTopicChange(
            ORDER_TOPICS.find((item) => item === event.target.value) ?? 'all'
          )
        }
      >
        <option value='all'>{t('orders.table.filters.all')}</option>

        {ORDER_TOPICS.map((topic) => (
          <option
            key={topic}
            value={topic}
          >
            {t(`orders.form.topics.${topic}`)}
          </option>
        ))}
      </NativeSelectField>

      {hasFilters && (
        <Button
          variant='secondary'
          onClick={onReset}
          className='sm:col-span-2 lg:col-span-1 lg:mt-8'
        >
          {t('orders.table.reset')}
        </Button>
      )}
    </div>
  );
};
