import { describe, it, expect } from 'vitest';
import { getVerdict } from './verdict.js';
import { searchDishes, allDishes } from './search.js';

const dish = (id) => allDishes.find((x) => x.id === id);
const prof = (p) => ({ allergens: [], diets: [], health: [], ...p });

describe('expanded dish list', () => {
  it('has more than 100 dishes across many cuisines', () => {
    expect(allDishes.length).toBeGreaterThan(100);
    const cuisines = new Set(allDishes.map((d) => d.cuisine));
    for (const c of ['Malay', 'Chinese', 'Indian', 'Western', 'American', 'Japanese', 'Korean', 'Thai', 'Vietnamese', 'Mexican', 'Middle Eastern']) {
      expect(cuisines.has(c)).toBe(true);
    }
  });

  it.each([
    ['burger', 'Cheeseburger'], ['fries', 'French Fries'], ['tom yam', 'Tom Yum Goong'], ['sushi', 'Salmon Sushi'],
    ['ayam berempah', 'Ayam Goreng Berempah'], ['carbonara', 'Spaghetti Carbonara'], ['butter chicken', 'Butter Chicken'],
    ['pad thai', 'Pad Thai'], ['kimchi', 'Kimchi Fried Rice'], ['shawarma', 'Chicken Shawarma'],
  ])('searching "%s" finds %s', (q, name) => {
    expect(searchDishes(q).map((d) => d.name)).toContain(name);
  });

  it('sample verdicts follow the rules', () => {
    expect(getVerdict(dish('pad-thai'), prof({ allergens: [{ id: 'peanut' }] })).color).toBe('red');
    expect(getVerdict(dish('tom-yum'), prof({ allergens: [{ id: 'shellfish' }] })).color).toBe('red');
    expect(getVerdict(dish('cheeseburger'), prof({ diets: ['vegetarian'] })).color).toBe('red');
    expect(getVerdict(dish('carbonara'), prof({ diets: ['halal'] })).color).toBe('amber');       // pork only at non-halal outlets
    expect(getVerdict(dish('sweet-sour-pork'), prof({ diets: ['halal'] })).color).toBe('red');
    expect(getVerdict(dish('butter-chicken'), prof({ diets: ['vegan'] })).color).toBe('red');
    expect(getVerdict(dish('butter-chicken'), prof({ allergens: [{ id: 'tree_nut' }] })).color).toBe('amber'); // cashew paste
    expect(getVerdict(dish('chana-masala'), prof({ diets: ['vegetarian'] })).color).toBe('green');
    expect(getVerdict(dish('miso-soup'), prof({ diets: ['vegetarian'] })).color).toBe('red');      // dashi is fish stock
    expect(getVerdict(dish('mango-sticky-rice'), prof({ allergens: [{ id: 'wheat' }] })).color).toBe('green');
  });
});

describe('meat whose type varies', () => {
  it.each(['hot-dog', 'tacos', 'burrito', 'nasi-briyani', 'murtabak', 'roti-john', 'ramen', 'banh-mi'])(
    '%s is red for a vegetarian', (id) => {
      expect(getVerdict(dish(id), prof({ diets: ['vegetarian'] })).color).toBe('red');
    });

  it('a hot dog is only amber for someone avoiding beef (it may be chicken)', () => {
    expect(getVerdict(dish('hot-dog'), prof({ diets: ['no_beef'] })).color).toBe('amber');
  });
});

describe('search drops weak matches', () => {
  it.each([
    ['kopi', []],
    ['roti', ['Roti Canai', 'Roti John']],
    ['nasi lmak', ['Nasi Lemak']],
    ['briyani', ['Nasi Briyani']],
  ])('"%s" suggests %j', (q, names) => {
    expect(searchDishes(q).map((d) => d.name)).toEqual(names);
  });

  it('still forgives typos', () => {
    expect(searchDishes('roti chanai')[0].name).toBe('Roti Canai');
    expect(searchDishes('char kuey teow')[0].name).toBe('Char Kway Teow');
  });
});

it('a vegetarian sees one meat reason for a hot dog, not one per sausage type', () => {
  const reasons = getVerdict(dish('hot-dog'), prof({ diets: ['vegetarian'] })).reasons;
  expect(reasons.filter((r) => r.kind === 'diet')).toHaveLength(1);
});

it('a vegetarian sees one reason for satay, not chicken plus beef plus mutton', () => {
  const reasons = getVerdict(dish('satay'), prof({ diets: ['vegetarian'] })).reasons;
  expect(reasons.filter((r) => r.kind === 'diet').map((r) => r.level)).toEqual(['red']);
});
