import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { IntlProvider } from '@/contexts/intl/IntlProvider';
import { IntlText } from '@/contexts/intl/IntlText';

import ru from '@/messages/ru.json';

const renderText = (ui: React.ReactNode) =>
  render(
    <IntlProvider
      locale='ru'
      messages={ru}
    >
      {ui}
    </IntlProvider>
  );

describe('IntlText', () => {
  it('renders a message by typed path', () => {
    renderText(<IntlText path='landing.hero.title' />);

    expect(screen.getByText('Видно насквозь')).toBeInTheDocument();
  });

  it('substitutes values', () => {
    renderText(
      <IntlText
        path='design.tokens.ms'
        values={{ value: 90 }}
      />
    );

    expect(screen.getByText('90 мс')).toBeInTheDocument();
  });
});
