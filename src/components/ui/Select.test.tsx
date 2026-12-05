import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Select } from './Select';

const OPTIONS = [
  { value: 'site', label: 'Новый сайт' },
  { value: 'app', label: 'Веб-приложение' },
  { value: 'other', label: 'Другое' }
] as const;

const setup = (value = '') => {
  const onChange = vi.fn();

  render(
    <Select
      id='topic'
      options={OPTIONS}
      value={value}
      placeholder='Выберите'
      onChange={onChange}
    />
  );

  return { onChange, trigger: screen.getByRole('combobox') };
};

describe('Select', () => {
  it('shows the placeholder and the selected label', () => {
    const { trigger } = setup();

    expect(trigger).toHaveTextContent('Выберите');
  });

  it('shows the label of the current value', () => {
    const { trigger } = setup('app');

    expect(trigger).toHaveTextContent('Веб-приложение');
  });

  it('opens on click and selects an option', async () => {
    const user = userEvent.setup();
    const { trigger, onChange } = setup();

    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('option', { name: 'Другое' }));

    expect(onChange).toHaveBeenCalledWith('other');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('moves with arrows and selects with Enter', async () => {
    const user = userEvent.setup();
    const { trigger, onChange } = setup();

    trigger.focus();
    await user.keyboard('{ArrowDown}');

    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith('app');
    expect(trigger).toHaveFocus();
  });

  it('closes on Escape and keeps focus on the trigger', async () => {
    const user = userEvent.setup();
    const { trigger, onChange } = setup();

    trigger.focus();
    await user.keyboard('{Enter}{Escape}');

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('points aria-activedescendant at the active option', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();

    trigger.focus();
    await user.keyboard('{ArrowDown}{End}');

    const active = trigger.getAttribute('aria-activedescendant');

    expect(active).toBeTruthy();
    expect(document.getElementById(active ?? '')).toHaveTextContent('Другое');
  });

  it('jumps to an option by its first letter', async () => {
    const user = userEvent.setup();
    const { trigger, onChange } = setup();

    trigger.focus();
    await user.keyboard('{Enter}в{Enter}');

    expect(onChange).toHaveBeenCalledWith('app');
  });
});
