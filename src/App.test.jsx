// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

async function onboard(user, { name = 'Aina', allergens = [], diets = [], health = [] } = {}) {
  render(<App />);
  await user.click(screen.getByRole('button', { name: "Let's start" }));
  await user.click(screen.getByRole('button', { name: 'I understand' }));
  const input = screen.getByLabelText('Name');
  await user.clear(input);
  await user.type(input, name);
  await user.click(screen.getByRole('button', { name: 'Next' }));
  for (const a of allergens) await user.click(screen.getByRole('button', { name: new RegExp(a) }));
  await user.click(screen.getByRole('button', { name: /next/i }));
  for (const d of [...diets, ...health]) await user.click(screen.getByRole('button', { name: new RegExp(d) }));
  await user.click(screen.getByRole('button', { name: 'Done' }));
}

async function search(user, text) {
  const box = screen.getByRole('searchbox');
  await user.clear(box);
  await user.type(box, text);
}

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('TanyaDulu app flow', () => {
  it('onboards, saves the profile, and skips onboarding on the next visit', async () => {
    const user = userEvent.setup();
    await onboard(user, { allergens: ['Peanut'] });
    expect(screen.getByText('What are you about to order?')).toBeTruthy();
    cleanup();
    render(<App />);
    expect(screen.getByText('What are you about to order?')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('tanyadulu:v1')).profiles[0].name).toBe('Aina');
  });

  it('alias search finds Char Kway Teow and shows an amber card for a halal profile', async () => {
    const user = userEvent.setup();
    await onboard(user, { diets: ['Halal'] });
    await search(user, 'ckt');
    await user.click(screen.getByRole('button', { name: /Char Kway Teow/ }));
    expect(screen.getByText('Check first')).toBeTruthy();
    expect(screen.getByText(/May not be halal: lard/i)).toBeTruthy();
    expect(screen.getByText(/halal certificate/i)).toBeTruthy();
  });

  it('red card for peanut allergy + Satay, with a vendor screen in Malay', async () => {
    const user = userEvent.setup();
    await onboard(user, { allergens: ['Peanut'] });
    await search(user, 'satay');
    await user.click(screen.getByRole('button', { name: /^Satay/ }));
    expect(screen.getByText('Avoid')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /Ask the vendor/ }));
    const dialog = screen.getByRole('dialog', { name: /vendor/i });
    expect(within(dialog).getByText(/Saya ada alahan teruk kepada kacang tanah/)).toBeTruthy();
  });

  it('typing "laksa" offers both laksas instead of guessing', async () => {
    const user = userEvent.setup();
    await onboard(user);
    await search(user, 'laksa');
    expect(screen.getByRole('button', { name: /Asam Laksa/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Curry Laksa/ })).toBeTruthy();
  });

  it('AI is only called when the user taps, sends only the dish name, and failure shows a friendly card', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ detail: 'AI check is not configured.' }), { status: 503 }),
    );
    await onboard(user, { allergens: ['Shellfish'] });
    await search(user, 'mee siam');
    expect(fetchMock).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /Check "mee siam" with AI/ }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ name: 'mee siam' });
    expect(await screen.findByText("We couldn't check this dish")).toBeTruthy();
  });

  it('an AI dish with no conflicts is shown as amber, not green', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      found: true, id: 'ai-x', name: 'Mee Siam', cuisine: 'Malay', description: '', aliases: [],
      contains: [], mayContain: [], health: { sugar: 'low', sodium: 'low', cholesterol: 'low' },
      customizations: [], sources: [{ title: 'Example', url: 'https://example.com' }], source: 'ai',
    }), { status: 200 }));
    await onboard(user);
    await search(user, 'mee siam');
    await user.click(screen.getByRole('button', { name: /with AI/ }));
    expect(await screen.findByText('Check first')).toBeTruthy();
    expect(screen.getByText(/AI estimate/)).toBeTruthy();
  });

  it('group table shows a verdict per person', async () => {
    const user = userEvent.setup();
    await onboard(user, { name: 'Me', allergens: ['Peanut'] });
    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('button', { name: /Add a person/ }));
    await user.type(screen.getByLabelText('Name'), 'Atuk');
    await user.click(screen.getByRole('button', { name: /Low sodium/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: /Back/ }));
    await user.click(screen.getByLabelText(/Group Table/));
    await search(user, 'soto');
    await user.click(screen.getByRole('button', { name: /Soto Ayam/ }));
    expect(screen.getByText('Not suitable for everyone')).toBeTruthy();
    const people = screen.getAllByRole('listitem').filter((li) => li.classList.contains('person'));
    expect(people.map((li) => li.className)).toEqual(['person green', 'person amber']);
  });

  it('T2: focus lands on the verdict, and returns to "Ask the vendor" after closing the vendor screen', async () => {
    const user = userEvent.setup();
    await onboard(user, { allergens: ['Peanut'] });
    await search(user, 'satay');
    await user.click(screen.getByRole('button', { name: /^Satay/ }));
    expect(document.activeElement.classList.contains('signboard')).toBe(true);
    const askBtn = screen.getByRole('button', { name: /Ask the vendor/ });
    await user.click(askBtn);
    const dialog = screen.getByRole('dialog', { name: /vendor/i });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement.getAttribute('lang')).toBe('ms');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: /vendor/i })).toBeNull();
    expect(document.activeElement).toBe(askBtn);
  });

  it('T1: vendor screen shows 3 questions first, then "More questions"', async () => {
    const user = userEvent.setup();
    await onboard(user, { allergens: ['Shellfish', 'Egg', 'Soy'], diets: ['Halal'] });
    await search(user, 'ckt');
    await user.click(screen.getByRole('button', { name: /Char Kway Teow/ }));
    await user.click(screen.getByRole('button', { name: /Ask the vendor/ }));
    const dialog = screen.getByRole('dialog', { name: /vendor/i });
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(3);
    expect(within(dialog).getAllByRole('listitem')[0].textContent).toMatch(/alahan/);
    await user.click(within(dialog).getByRole('button', { name: /More questions/ }));
    expect(within(dialog).getAllByRole('listitem').length).toBeGreaterThan(3);
  });

  it('T3: while the AI is checking, a "Checking" board shows and the AI button is disabled', async () => {
    const user = userEvent.setup();
    let resolve;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockReturnValue(new Promise((r) => { resolve = r; }));
    await onboard(user);
    await search(user, 'mee siam');
    const btn = screen.getByRole('button', { name: /with AI/ });
    await user.click(btn);
    expect(screen.getByText('Checking')).toBeTruthy();
    expect(screen.queryByText('Avoid')).toBeNull();
    expect(btn.disabled).toBe(true);
    await user.click(btn);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    resolve(new Response(JSON.stringify({ found: false }), { status: 200 }));
    expect(await screen.findByText("We couldn't check this dish")).toBeTruthy();
  });
});
