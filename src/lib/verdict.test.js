import { describe, it, expect } from 'vitest';
import { getVerdict, getGroupVerdict } from './verdict.js';
import dishes from '../data/dishes.json';

const dish = (id) => {
  const d = dishes.find((x) => x.id === id);
  if (!d) throw new Error(`missing dish ${id}`);
  return d;
};
const profile = (p = {}) => ({ allergens: [], diets: [], health: [], ...p });
const allergy = (id, severity) => profile({ allergens: [{ id, severity }] });

describe('allergens', () => {
  it('peanut allergy + Satay -> red', () => {
    expect(getVerdict(dish('satay'), allergy('peanut')).color).toBe('red');
  });
  it('shellfish allergy + Nasi Lemak -> amber (hidden belacan in sambal)', () => {
    const v = getVerdict(dish('nasi-lemak'), allergy('shellfish'));
    expect(v.color).toBe('amber');
    expect(v.reasons.some((r) => /belacan/i.test(r.text))).toBe(true);
  });
  it('no allergies or diets -> green', () => {
    expect(getVerdict(dish('nasi-lemak'), profile()).color).toBe('green');
  });
  it('severity "unsure" is treated as severe (cross-contact note on green)', () => {
    const v = getVerdict(dish('thosai'), allergy('shellfish', 'unsure'));
    expect(v.color).toBe('green');
    expect(v.notes.some((n) => /cross-contact/i.test(n))).toBe(true);
  });
  it('missing severity defaults to severe', () => {
    const v = getVerdict(dish('thosai'), allergy('shellfish', undefined));
    expect(v.notes.some((n) => /cross-contact/i.test(n))).toBe(true);
  });
  it('mild allergy gets no cross-contact note', () => {
    const v = getVerdict(dish('thosai'), allergy('shellfish', 'mild'));
    expect(v.notes.some((n) => /cross-contact/i.test(n))).toBe(false);
  });
  it('green never uses the word "safe"', () => {
    const v = getVerdict(dish('thosai'), allergy('shellfish'));
    expect(JSON.stringify(v)).not.toMatch(/\bsafe\b/i);
  });
});

describe('diets', () => {
  it('halal + Bak Kut Teh -> red', () => {
    expect(getVerdict(dish('bak-kut-teh'), profile({ diets: ['halal'] })).color).toBe('red');
  });
  it('halal + Char Kway Teow -> amber (lard) + certification note', () => {
    const v = getVerdict(dish('char-kway-teow'), profile({ diets: ['halal'] }));
    expect(v.color).toBe('amber');
    expect(v.notes.some((n) => /halal certificate/i.test(n))).toBe(true);
  });
  it('halal note appears even on green cards', () => {
    const v = getVerdict(dish('nasi-lemak'), profile({ diets: ['halal'] }));
    expect(v.color).toBe('green');
    expect(v.notes.some((n) => /halal certificate/i.test(n))).toBe(true);
  });
  it('no beef + Beef Rendang -> red', () => {
    expect(getVerdict(dish('beef-rendang'), profile({ diets: ['no_beef'] })).color).toBe('red');
  });
  it('vegan + Teh Tarik -> red (condensed milk)', () => {
    expect(getVerdict(dish('teh-tarik'), profile({ diets: ['vegan'] })).color).toBe('red');
  });
});

describe('health goals', () => {
  it('low sodium + Soto Ayam -> amber, never red', () => {
    expect(getVerdict(dish('soto-ayam'), profile({ health: ['low_sodium'] })).color).toBe('amber');
  });
  it('health goals alone never produce red on any dish', () => {
    const p = profile({ health: ['low_sugar', 'low_sodium', 'low_cholesterol'] });
    for (const d of dishes) expect(getVerdict(d, p).color).not.toBe('red');
  });
});

describe('combining reasons', () => {
  it('peanut allergy + low sugar on Rojak -> red with both reasons listed', () => {
    const p = profile({ allergens: [{ id: 'peanut' }], health: ['low_sugar'] });
    const v = getVerdict(dish('rojak-buah'), p);
    expect(v.color).toBe('red');
    expect(v.reasons.some((r) => r.kind === 'allergen')).toBe(true);
    expect(v.reasons.some((r) => r.kind === 'health')).toBe(true);
  });
});

describe('AI dishes', () => {
  it('an AI dish with no conflicts is capped at amber, never green', () => {
    const ai = { name: 'Mystery Noodles', contains: [], mayContain: [], health: {}, source: 'ai' };
    expect(getVerdict(ai, profile()).color).toBe('amber');
  });
  it('an AI dish can still be red', () => {
    const ai = { name: 'X', contains: [{ tag: 'peanut', item: 'peanuts' }], mayContain: [], health: {}, source: 'ai' };
    expect(getVerdict(ai, allergy('peanut')).color).toBe('red');
  });
});

describe('group table', () => {
  it('summary is the worst colour and vendor questions are de-duplicated', () => {
    const a = { name: 'A', ...allergy('peanut') };
    const b = { name: 'B', ...allergy('peanut') };
    const c = { name: 'C', ...profile() };
    const g = getGroupVerdict(dish('satay'), [a, b, c]);
    expect(g.color).toBe('red');
    expect(g.people.map((x) => x.verdict.color)).toEqual(['red', 'red', 'green']);
    expect(new Set(g.asks.map((x) => x.ms)).size).toBe(g.asks.length);
  });
});

describe('vendor question order (T1)', () => {
  it('group asks put allergy statements before diet and health questions', () => {
    const a = { name: 'A', ...profile({ health: ['low_sodium'], diets: ['halal'] }) };
    const b = { name: 'B', ...allergy('shellfish') };
    const g = getGroupVerdict(dish('char-kway-teow'), [a, b]);
    expect(g.asks[0].ms).toMatch(/alahan teruk/);
    const pri = g.asks.map((x) => x.priority);
    expect(pri).toEqual([...pri].sort((x, y) => x - y));
    expect(g.asks.at(-1).priority).toBe(2);
  });
});
