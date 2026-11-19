// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

beforeEach(() => localStorage.setItem('tanyadulu:v1', JSON.stringify({
  onboarded: true, textSize: 'normal', activeId: 'a', groupMode: false, groupIds: ['a'],
  profiles: [{ id: 'a', name: 'Me', avatar: '🙂', allergens: [{ id: 'shellfish', severity: 'severe' }], custom: [], diets: [], health: [] }],
})));
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });

describe('What\'s in it', () => {
  it('an AI answer for a dish not in the list shows its ingredients and allergy groups, open by default', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({
      found: true, id: 'ai-ayam-berempah', name: 'Ayam Berempah', cuisine: 'Malay', description: 'Spiced fried chicken.',
      aliases: [], source: 'ai', sources: [], customizations: [],
      contains: [{ tag: 'chicken', item: 'chicken' }, { tag: 'wheat', item: 'all-purpose flour' }],
      mayContain: [{ tag: 'shellfish', item: 'belacan', note: 'Some spice pastes add shrimp paste.' }],
      health: { sugar: 'low', sodium: 'medium', cholesterol: 'high' },
    }), { status: 200 }));
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('searchbox'), 'ayam berempah');
    await user.click(screen.getByRole('button', { name: /with AI/ }));
    expect(await screen.findByText("What's in it, according to AI")).toBeTruthy();
    expect(screen.getByText('all-purpose flour')).toBeTruthy();
    expect(screen.getByText('wheat/gluten')).toBeTruthy();
    expect(screen.getByText('Usually in it')).toBeTruthy();
    expect(screen.getByText('Sometimes hidden in it')).toBeTruthy();
    expect(screen.getByText('Check first')).toBeTruthy(); // hidden belacan vs shellfish allergy
    expect(screen.getByText("What's in it, according to AI").closest('details').open).toBe(true);
  });

  it('curated dishes show their ingredients too, folded', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole('searchbox'), 'satay');
    await user.click(screen.getByRole('button', { name: /^Satay/ }));
    const summary = screen.getByText("What's in it");
    expect(summary.closest('details').open).toBe(false);
    expect(screen.getByText('peanut sauce (kuah kacang)')).toBeTruthy();
  });
});
