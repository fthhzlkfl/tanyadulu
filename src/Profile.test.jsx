// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

const seed = (profile) => localStorage.setItem('tanyadulu:v1', JSON.stringify({
  onboarded: true, textSize: 'normal', activeId: 'a', groupMode: false, groupIds: ['a'],
  profiles: [{ id: 'a', name: 'Aina', avatar: '🧑', allergens: [], custom: [], diets: [], health: [], ...profile }],
}));
const saved = () => JSON.parse(localStorage.getItem('tanyadulu:v1')).profiles[0];

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('My profile page', () => {
  it('shows allergies, diet and health goals', async () => {
    seed({ allergens: [{ id: 'peanut', severity: 'severe' }], custom: [{ name: 'Durian', severity: 'mild' }], diets: ['halal'] });
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'My profile' }));
    expect(screen.getByRole('heading', { name: 'Aina' })).toBeTruthy();
    expect(screen.getByText(/Peanut/)).toBeTruthy();
    expect(screen.getByText('Severe')).toBeTruthy();
    expect(screen.getByText('Durian')).toBeTruthy();
    expect(screen.getByText('Halal')).toBeTruthy();
  });

  it('clarifies an allergy and saves it, which changes the verdict', async () => {
    seed({ allergens: [{ id: 'shellfish', severity: 'severe' }] });
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'My profile' }));
    await user.click(screen.getByRole('button', { name: 'Clarify Shellfish' }));
    await user.click(screen.getByLabelText(/Shrimp paste/));
    await user.type(screen.getByLabelText(/Note for yourself/), 'EpiPen in my bag');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(saved().allergens[0]).toEqual({ id: 'shellfish', severity: 'severe', only: ['prawn', 'crab'], note: 'EpiPen in my bag' });
    expect(screen.getByText('Only: Prawns / shrimp, Crab')).toBeTruthy();
    expect(screen.getByText('Note: EpiPen in my bag')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.type(screen.getByRole('searchbox'), 'nasi lemak');
    await user.click(screen.getByRole('button', { name: /Nasi Lemak/ }));
    expect(screen.getByText('No known conflicts')).toBeTruthy();
    expect(screen.getByText(/Not counted: belacan/)).toBeTruthy();
  });

  it('"small traces are OK" is only available for mild allergies', async () => {
    seed({ allergens: [{ id: 'dairy', severity: 'severe' }] });
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'My profile' }));
    await user.click(screen.getByRole('button', { name: 'Clarify Dairy' }));
    const traces = screen.getByLabelText(/Small traces are OK/);
    expect(traces.disabled).toBe(true);
    await user.click(screen.getByLabelText(/upsets my stomach/));
    expect(traces.disabled).toBe(false);
    await user.click(traces);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(saved().allergens[0]).toMatchObject({ id: 'dairy', severity: 'mild', tracesOk: true });
  });
});
