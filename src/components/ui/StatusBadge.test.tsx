import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { IntlProvider } from '@/contexts/intl';

import ru from '@/messages/ru.json';

import { StatusBadge, type TStatus } from './StatusBadge';

const STATUSES: TStatus[] = ['accepted', 'fixed', 'rewritten'];

describe('StatusBadge', () => {
  it.each(STATUSES)('shows the text of the %s status', (status) => {
    render(
      <IntlProvider
        locale='ru'
        messages={ru}
      >
        <StatusBadge status={status} />
      </IntlProvider>
    );

    expect(screen.getByText(ru.glass.status[status])).toHaveAttribute(
      'data-status',
      status
    );
  });
});
