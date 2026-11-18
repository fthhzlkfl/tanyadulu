import { describe, it, expect } from 'vitest';
import { getVerdict, getGroupVerdict, profileAsks } from './verdict.js';
import { fixedAllergenFor, termsFor, textMentions } from './taxonomy.js';
import dishes from '../data/dishes.json';

const dish = (id) => dishes.find((x) => x.id === id);
const withCustom = (name, severity) => ({ allergens: [], diets: [], health: [], custom: [{ name, severity }] });

describe('typed (custom) allergies', () => {
  it('found in the usual recipe -> red (chicken on Satay)', () => {
    const v = getVerdict(dish('satay'), withCustom('chicken'));
    expect(v.color).toBe('red');
    expect(v.reasons.some((r) => r.kind === 'custom' && /chicken/i.test(r.text))).toBe(true);
  });
  it('found in the dish description -> red (coconut on Nasi Lemak, via "Coconut-milk")', () => {
    expect(getVerdict(dish('nasi-lemak'), withCustom('coconut')).color).toBe('red');
  });
  it('Malay synonyms are searched too (coconut also finds santan)', () => {
    expect(termsFor('coconut')).toContain('santan');
    expect(textMentions('Rice cooked in santan', termsFor('coconut'))).toBe(true);
  });
  it('found only among hidden ingredients -> amber (taucu in Mee Rebus)', () => {
    const v = getVerdict(dish('mee-rebus'), withCustom('taucu'));
    expect(v.color).toBe('amber');
    expect(v.reasons.some((r) => /May contain taucu/.test(r.text))).toBe(true);
  });
  it('not found + severe or not sure -> amber "can\'t check", never green', () => {
    const v = getVerdict(dish('thosai'), withCustom('durian', 'unsure'));
    expect(v.color).toBe('amber');
    expect(v.reasons.some((r) => /can't check for durian/i.test(r.text))).toBe(true);
    expect(v.asks[0].ms).toMatch(/alahan teruk kepada durian/);
  });
  it('not found + mild -> stays green with a note', () => {
    const v = getVerdict(dish('thosai'), withCustom('durian', 'mild'));
    expect(v.color).toBe('green');
    expect(v.notes.some((n) => /can't check for durian/i.test(n))).toBe(true);
  });
  it('matches whole words only ("pea" does not match "peanuts")', () => {
    expect(textMentions('crushed peanuts', termsFor('pea'))).toBe(false);
    expect(textMentions('sweet corn', termsFor('corn'))).toBe(true);
  });
  it('typed words for listed allergens map to the listed box', () => {
    expect(fixedAllergenFor('Prawns')).toBe('shellfish');
    expect(fixedAllergenFor('peanuts')).toBe('peanut');
    expect(fixedAllergenFor('durian')).toBe(null);
  });
  it('custom allergies join group verdicts and the "couldn\'t check" vendor questions', () => {
    const g = getGroupVerdict(dish('thosai'), [withCustom('durian'), { allergens: [], diets: [], health: [] }]);
    expect(g.color).toBe('amber');
    expect(profileAsks([withCustom('durian')])[0].en).toMatch(/durian/);
  });
  it('profiles saved before this feature (no custom field) still work', () => {
    expect(getVerdict(dish('thosai'), { allergens: [], diets: [], health: [] }).color).toBe('green');
  });
});
