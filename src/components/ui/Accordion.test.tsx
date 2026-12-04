import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Accordion, AccordionItem } from './Accordion';

const renderAccordion = () =>
  render(
    <Accordion>
      <AccordionItem summary='Первый'>Тело первого</AccordionItem>

      <AccordionItem
        summary='Второй'
        defaultOpen
      >
        Тело второго
      </AccordionItem>
    </Accordion>
  );

describe('Accordion', () => {
  it('reflects the open state in aria-expanded', () => {
    renderAccordion();

    expect(screen.getByRole('button', { name: 'Первый' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByRole('button', { name: 'Второй' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('toggles on click and links the button to its region', () => {
    renderAccordion();

    const button = screen.getByRole('button', { name: 'Первый' });

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('region', { name: 'Первый' }).closest('[data-collapse]')
    ).toHaveAttribute('data-collapse', 'open');

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps a closed panel inert so it cannot take focus', () => {
    const { container } = renderAccordion();
    const closed = container.querySelector('[data-collapse="closed"]');

    expect(closed).toHaveAttribute('inert');
  });
});
