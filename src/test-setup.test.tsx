import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ru from '@/messages/ru.json';

describe('test environment', () => {
  it('renders a component with jsdom and jest-dom matchers', () => {
    render(<h1>{ru.home.title}</h1>);

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});
