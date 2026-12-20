import { useIntl } from '@/contexts/intl';

import { ORDER_TOPICS } from '@/modules/orders/constants/form';
import { ORDER_STATUSES } from '@/modules/orders/constants/table';
import type { IOrderTableState } from '@/modules/orders/types/orderTable.types';

import { Field, SelectField } from '@/components/ui';

interface IOrderTableControlsProps {
  state: IOrderTableState;
  onQueryChange: (query: string) => void;
  onStatusChange: (status: IOrderTableState['status']) => void;
  onTopicChange: (topic: IOrderTableState['topic']) => void;
}

export const OrderTableControls = ({
  state,
  onQueryChange,
  onStatusChange,
  onTopicChange
}: IOrderTableControlsProps) => {
  const { t } = useIntl();

  const allOption = { value: 'all', label: t('orders.table.filters.all') };
  const statusOptions = [
    allOption,
    ...ORDER_STATUSES.map((status) => ({
      value: status,
      label: t(`orders.table.status.${status}`)
    }))
  ];
  const topicOptions = [
    allOption,
    ...ORDER_TOPICS.map((topic) => ({
      value: topic,
      label: t(`orders.form.topics.${topic}`)
    }))
  ];

  return (
    <div
      role='search'
      aria-label={t('orders.table.controlsLabel')}
      className='grid grid-cols-[minmax(0,1fr)] items-start gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]'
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

      <SelectField
        label={t('orders.table.filters.status')}
        placeholder={t('orders.table.filters.all')}
        options={statusOptions}
        value={state.status}
        onChange={(value) =>
          onStatusChange(ORDER_STATUSES.find((item) => item === value) ?? 'all')
        }
      />

      <SelectField
        label={t('orders.table.filters.topic')}
        placeholder={t('orders.table.filters.all')}
        options={topicOptions}
        value={state.topic}
        onChange={(value) =>
          onTopicChange(ORDER_TOPICS.find((item) => item === value) ?? 'all')
        }
      />
    </div>
  );
};
