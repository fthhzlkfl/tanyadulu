// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('typing your own allergy', () => {
  it('is saved on the device and used in results', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: "Let's start" }));
    await user.click(screen.getByRole('button', { name: 'I understand' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    const field = screen.getByLabelText(/Allergy not listed/);
    await user.type(field, 'Durian{Enter}');
    expect(screen.getByText('Added Durian.')).toBeTruthy();
    // A listed allergen typed by hand ticks its box instead
    await user.type(field, 'prawns{Enter}');
    expect(screen.getByRole('button', { name: /Shellfish/ }).getAttribute('aria-pressed')).toBe('true');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Done' }));

    const saved = JSON.parse(localStorage.getItem('tanyadulu:v1'));
    expect(saved.profiles[0].custom).toEqual([{ name: 'Durian', severity: 'unsure' }]);

    await user.type(screen.getByRole('searchbox'), 'thosai');
    await user.click(screen.getByRole('button', { name: /Thosai/ }));
    expect(screen.getByText('Check first')).toBeTruthy();
    expect(screen.getByText(/can't check for Durian/i)).toBeTruthy();
  });

  it('can be removed again in Settings', async () => {
    localStorage.setItem('tanyadulu:v1', JSON.stringify({
      onboarded: true, textSize: 'normal', activeId: 'a', groupMode: false, groupIds: ['a'],
      profiles: [{ id: 'a', name: 'Me', avatar: '🙂', allergens: [], custom: [{ name: 'MSG', severity: 'mild' }], diets: [], health: [] }],
    }));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('button', { name: /Me/ }));
    await user.click(screen.getByRole('button', { name: 'Remove MSG' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(JSON.parse(localStorage.getItem('tanyadulu:v1')).profiles[0].custom).toEqual([]);
  });
});
