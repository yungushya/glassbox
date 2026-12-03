import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from './Segmented';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs';

const OPTIONS = [
  { value: 'a', label: 'Первый' },
  { value: 'b', label: 'Второй' }
] as const;

describe('SegmentedControl', () => {
  it('marks the current value as pressed', () => {
    render(
      <SegmentedControl
        aria-label='Группа'
        options={OPTIONS}
        value='b'
        onChange={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Второй' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Первый' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('reports the chosen value on click and from the keyboard', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(
      <SegmentedControl
        aria-label='Группа'
        options={OPTIONS}
        value='a'
        onChange={onChange}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Второй' }));
    screen.getByRole('button', { name: 'Первый' }).focus();
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenNthCalledWith(1, 'b', expect.anything());
    expect(onChange).toHaveBeenNthCalledWith(2, 'a', expect.anything());
  });
});

describe('Tabs', () => {
  it('switches the selected tab and its panel', async () => {
    const user = userEvent.setup();

    render(
      <Tabs defaultValue='one'>
        <TabsList>
          <TabsTrigger value='one'>Один</TabsTrigger>

          <TabsTrigger value='two'>Два</TabsTrigger>
        </TabsList>

        <TabsContent value='one'>Текст один</TabsContent>

        <TabsContent value='two'>Текст два</TabsContent>
      </Tabs>
    );

    expect(screen.getByRole('tab', { name: 'Один' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await user.click(screen.getByRole('tab', { name: 'Два' }));

    expect(screen.getByRole('tab', { name: 'Два' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText('Текст два')).toBeVisible();
  });
});
