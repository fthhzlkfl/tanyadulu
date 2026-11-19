// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

beforeEach(() => localStorage.setItem('tanyadulu:v1', JSON.stringify({
  onboarded: true, textSize: 'normal', activeId: 'a', groupMode: false, groupIds: ['a'],
  profiles: [{ id: 'a', name: 'Me', avatar: '🙂', allergens: [{ id: 'peanut' }], custom: [], diets: [], health: [] }],
})));
afterEach(() => { cleanup(); localStorage.clear(); });

describe('Browse by cuisine', () => {
  it('shows one cuisine at a time, and a dish opens its result', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByText('Pad Thai')).toBeNull();
    const thai = screen.getByRole('button', { name: /^Thai\s+6$/ });
    await user.click(thai);
    expect(thai.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('heading', { name: 'Thai dishes' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^Japanese/ }));
    expect(screen.queryByRole('heading', { name: 'Thai dishes' })).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Thai/ }));
    await user.click(screen.getByRole('button', { name: 'Pad Thai' }));
    expect(screen.getByText('Avoid')).toBeTruthy(); // peanuts on top
  });

  it('tapping the selected cuisine again closes it', async () => {
    const user = userEvent.setup();
    render(<App />);
    const korean = screen.getByRole('button', { name: /^Korean/ });
    await user.click(korean);
    await user.click(korean);
    expect(screen.queryByRole('heading', { name: 'Korean dishes' })).toBeNull();
  });
});
