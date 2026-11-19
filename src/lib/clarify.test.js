import { describe, it, expect } from 'vitest';
import { getVerdict } from './verdict.js';
import { namedSubtypes, SUBTYPES } from './taxonomy.js';
import dishes from '../data/dishes.json';

const dish = (id) => dishes.find((x) => x.id === id);
const p = (sel) => ({ allergens: [sel], diets: [], health: [] });

describe('allergy clarifications', () => {
  it('"shrimp paste" is read as paste, not as shrimp', () => {
    const ids = (t) => namedSubtypes(t, SUBTYPES.shellfish).map((s) => s.id);
    expect(ids('belacan (shrimp paste)')).toEqual(['paste']);
    expect(ids('prawns, dried shrimp and belacan in the paste')).toEqual(['prawn', 'paste']);
    expect(ids('heh ko (thick prawn paste) on top')).toEqual(['paste']);
  });

  it('only prawns + crab: belacan in Nasi Lemak is not counted, and the result says so', () => {
    const v = getVerdict(dish('nasi-lemak'), p({ id: 'shellfish', severity: 'severe', only: ['prawn', 'crab'] }));
    expect(v.color).toBe('green');
    expect(v.notes.some((n) => /Not counted: belacan/.test(n))).toBe(true);
  });

  it('without a clarification the same dish still warns', () => {
    expect(getVerdict(dish('nasi-lemak'), p({ id: 'shellfish', severity: 'severe' })).color).toBe('amber');
  });

  it('a kept kind still warns (only shrimp paste: Asam Laksa heh ko is still red)', () => {
    const sel = { id: 'shellfish', severity: 'severe', only: ['paste'] };
    expect(getVerdict(dish('asam-laksa'), p(sel)).color).toBe('red');
  });

  it('unclear ingredient text is still flagged', () => {
    const d = { contains: [{ tag: 'shellfish', item: 'seafood stock' }], mayContain: [], health: {}, source: 'curated' };
    expect(getVerdict(d, p({ id: 'shellfish', severity: 'severe', only: ['crab'] })).color).toBe('red');
  });

  it('small traces OK (mild): hidden dairy in Roti Canai becomes a note', () => {
    const v = getVerdict(dish('roti-canai'), p({ id: 'dairy', severity: 'mild', tracesOk: true }));
    expect(v.reasons.some((r) => r.kind === 'allergen')).toBe(false);
    expect(v.notes.some((n) => /small traces are OK/.test(n))).toBe(true);
  });

  it('traces OK is ignored for severe and not-sure allergies', () => {
    for (const severity of ['severe', 'unsure', undefined]) {
      const v = getVerdict(dish('roti-canai'), p({ id: 'dairy', severity, tracesOk: true }));
      expect(v.reasons.some((r) => r.kind === 'allergen' && r.level === 'amber')).toBe(true);
    }
  });

  it('traces OK never hides an ingredient that is part of the usual recipe', () => {
    expect(getVerdict(dish('teh-tarik'), p({ id: 'dairy', severity: 'mild', tracesOk: true })).color).toBe('red');
  });
});
