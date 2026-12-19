import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { IntlProvider } from '@/contexts/intl';

import ru from '@/messages/ru.json';

import { StatusBadge, type TGlassStatus } from '@/components/ui/StatusBadge';

const STATUSES: TGlassStatus[] = ['accepted', 'fixed', 'rewritten'];

const renderWithIntl = (children: React.ReactNode) =>
  render(
    <IntlProvider
      locale='ru'
      messages={ru}
    >
      {children}
    </IntlProvider>
  );

describe('StatusBadge', () => {
  it.each(STATUSES)('shows the text of the %s status', (status) => {
    renderWithIntl(<StatusBadge status={status} />);

    expect(screen.getByText(ru.glass.status[status])).toHaveAttribute(
      'data-status',
      status
    );
  });

  it('shows a custom label for a row status', () => {
    renderWithIntl(
      <StatusBadge
        status='progress'
        label='В работе'
      />
    );

    expect(screen.getByText('В работе')).toHaveAttribute(
      'data-status',
      'progress'
    );
  });
});
