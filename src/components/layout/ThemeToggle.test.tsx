import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { IntlProvider } from '@/contexts/intl';
import { ThemeProvider } from '@/contexts/theme';

import ru from '@/messages/ru.json';

import { ThemeToggle } from '@/components/layout/ThemeToggle';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn()
    }))
  );
});

const renderToggle = () =>
  render(
    <IntlProvider
      locale='ru'
      messages={ru}
    >
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    </IntlProvider>
  );

describe('ThemeToggle', () => {
  it('keeps one static accessible name without pressed state', () => {
    renderToggle();

    const button = screen.getByRole('button', { name: ru.theme.toggle });

    expect(button).not.toHaveAttribute('aria-pressed');
  });

  it('switches to the opposite of the applied theme on every click', async () => {
    const user = userEvent.setup();

    renderToggle();

    const button = screen.getByRole('button', { name: ru.theme.toggle });

    await user.click(button);
    expect(localStorage.getItem('theme')).toBe('dark');

    await user.click(button);
    expect(localStorage.getItem('theme')).toBe('light');

    await user.click(button);
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('works from the keyboard', async () => {
    const user = userEvent.setup();

    renderToggle();
    await user.tab();
    await user.keyboard('{Enter}');

    expect(localStorage.getItem('theme')).toBe('dark');
  });
});
