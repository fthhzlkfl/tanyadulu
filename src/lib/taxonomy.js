// Single source of truth for what the app can check.
// Dish data uses TAGS; profiles pick ALLERGENS / DIETS / HEALTH goals that map onto tags.

export const TAGS = {
  peanut:    { label: 'peanut',            ms: 'kacang tanah' },
  tree_nut:  { label: 'tree nuts',         ms: 'kacang (gajus, badam, buah keras)' },
  shellfish: { label: 'shellfish',         ms: 'udang, ketam, belacan atau udang kering' },
  mollusc:   { label: 'molluscs',          ms: 'kerang, sotong atau sos tiram' },
  fish:      { label: 'fish',              ms: 'ikan, ikan bilis atau sos ikan' },
  egg:       { label: 'egg',               ms: 'telur' },
  dairy:     { label: 'dairy',             ms: 'susu, minyak sapi (ghee) atau susu pekat' },
  wheat:     { label: 'wheat/gluten',      ms: 'gandum (termasuk mi dan kicap)' },
  soy:       { label: 'soy',               ms: 'kacang soya (kicap, tauhu atau taucu)' },
  sesame:    { label: 'sesame',            ms: 'bijan atau minyak bijan' },
  pork:      { label: 'pork',              ms: 'daging babi' },
  lard:      { label: 'lard (pork fat)',   ms: 'minyak babi' },
  alcohol:   { label: 'alcohol / cooking wine', ms: 'arak atau wain masakan' },
  beef:      { label: 'beef',              ms: 'daging lembu' },
  chicken:   { label: 'chicken',           ms: 'ayam' },
  mutton:    { label: 'mutton / lamb',     ms: 'daging kambing' },
  meat:      { label: 'meat (type varies)', ms: 'daging' },
};
export const TAG_IDS = Object.keys(TAGS);

export const ALLERGENS = [
  { id: 'peanut',    emoji: '🥜', label: 'Peanut',       tags: ['peanut'] },
  { id: 'tree_nut',  emoji: '🌰', label: 'Tree nuts',    tags: ['tree_nut'] },
  { id: 'shellfish', emoji: '🦐', label: 'Shellfish',    tags: ['shellfish'] },
  { id: 'mollusc',   emoji: '🦪', label: 'Molluscs',     tags: ['mollusc'] },
  { id: 'fish',      emoji: '🐟', label: 'Fish',         tags: ['fish'] },
  { id: 'egg',       emoji: '🥚', label: 'Egg',          tags: ['egg'] },
  { id: 'dairy',     emoji: '🥛', label: 'Dairy',        tags: ['dairy'] },
  { id: 'wheat',     emoji: '🌾', label: 'Wheat/Gluten', tags: ['wheat'] },
  { id: 'soy',       emoji: '🫘', label: 'Soy',          tags: ['soy'] },
  { id: 'sesame',    emoji: '⚪', label: 'Sesame',       tags: ['sesame'] },
];

export const SEVERITIES = [
  { id: 'severe', label: 'I react badly / I carry an EpiPen' },
  { id: 'mild',   label: 'It just upsets my stomach' },
  { id: 'unsure', label: 'Not sure' },
];
// "Not sure" (or not answered) is treated as severe.
export const isSevere = (severity) => severity !== 'mild';

export const MEAT = ['meat', 'pork', 'lard', 'beef', 'chicken', 'mutton', 'fish', 'shellfish', 'mollusc'];
export const DIETS = [
  { id: 'halal',      emoji: '☪️', label: 'Halal',       tags: ['pork', 'lard', 'alcohol'] },
  { id: 'no_beef',    emoji: '🐄', label: 'No beef',     tags: ['beef'] },
  { id: 'vegetarian', emoji: '🥦', label: 'Vegetarian',  tags: MEAT },
  { id: 'vegan',      emoji: '🌱', label: 'Vegan',       tags: [...MEAT, 'egg', 'dairy'] },
];

export const HEALTH = [
  { id: 'low_sugar',       emoji: '🍬', label: 'Low sugar',       field: 'sugar',
    advice: 'Ask for less sugar or syrup, or have a smaller portion.',
    ms: 'Boleh kurangkan gula?' },
  { id: 'low_sodium',      emoji: '🧂', label: 'Low sodium',      field: 'sodium',
    advice: 'Ask for less salt or gravy, and avoid drinking all the soup.',
    ms: 'Boleh kurangkan garam dan kuah?' },
  { id: 'low_cholesterol', emoji: '🫀', label: 'Low cholesterol', field: 'cholesterol',
    advice: 'Ask for less oil or santan, or skip fried sides.',
    ms: 'Boleh kurangkan minyak dan santan?' },
];
export const HEALTH_LEVELS = ['low', 'medium', 'high'];

export const AVATARS = ['🙂', '😎', '🧑', '🧓', '👧', '🧒', '🧑‍🦱', '👩‍🦳', '🧔', '👵', '🐱', '🌟'];

export const MAX_PROFILES = 5;

export const byId = (list, id) => list.find((x) => x.id === id);

// ---------- Custom (typed) allergies ----------
export const MAX_CUSTOM_ALLERGIES = 5;

// Typed words that mean one of the 10 listed allergens: tick that box instead.
const FIXED_ALIASES = {
  peanut: ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'kacang tanah'],
  tree_nut: ['tree nut', 'tree nuts', 'nut', 'nuts', 'cashew', 'cashews', 'almond', 'almonds', 'candlenut', 'buah keras', 'walnut', 'walnuts'],
  shellfish: ['shellfish', 'prawn', 'prawns', 'shrimp', 'shrimps', 'crab', 'crabs', 'udang', 'ketam', 'belacan', 'crustacean'],
  mollusc: ['mollusc', 'molluscs', 'mollusk', 'squid', 'sotong', 'cockle', 'cockles', 'kerang', 'oyster', 'oysters', 'clam', 'clams'],
  fish: ['fish', 'ikan', 'anchovy', 'anchovies', 'ikan bilis'],
  egg: ['egg', 'eggs', 'telur'],
  dairy: ['dairy', 'milk', 'lactose', 'susu', 'ghee', 'butter', 'cheese'],
  wheat: ['wheat', 'gluten', 'gandum'],
  soy: ['soy', 'soya', 'soybean', 'soybeans', 'tofu', 'tauhu'],
  sesame: ['sesame', 'bijan'],
};

/** Returns the listed allergen id a typed word stands for, or null. */
export function fixedAllergenFor(text) {
  const t = normalize(text);
  for (const [id, words] of Object.entries(FIXED_ALIASES)) if (words.includes(t)) return id;
  return null;
}

// Common Malay / alternative names, so a typed allergy also finds local ingredient words.
const SYNONYMS = {
  msg: ['msg', 'monosodium glutamate', 'ajinomoto', 'perasa'],
  coconut: ['coconut', 'santan', 'kerisik', 'kelapa'],
  chilli: ['chilli', 'chili', 'chillies', 'cili', 'sambal', 'cili padi'],
  chili: ['chilli', 'chili', 'cili', 'sambal'],
  garlic: ['garlic', 'bawang putih'],
  onion: ['onion', 'onions', 'shallot', 'shallots', 'bawang'],
  pineapple: ['pineapple', 'nanas'],
  corn: ['corn', 'jagung', 'sweet corn'],
  mushroom: ['mushroom', 'mushrooms', 'cendawan'],
  tomato: ['tomato', 'tomatoes', 'ketchup', 'tomato sauce'],
  sugar: ['sugar', 'gula', 'gula melaka', 'syrup'],
  beans: ['bean', 'beans', 'kacang merah', 'red beans'],
  lentil: ['lentil', 'lentils', 'dhal', 'dal'],
  chicken: ['chicken', 'ayam'],
  beef: ['beef', 'daging lembu'],
  mutton: ['mutton', 'lamb', 'kambing'],
  pork: ['pork', 'babi', 'lard', 'char siu'],
  ginger: ['ginger', 'halia'],
  turmeric: ['turmeric', 'kunyit'],
  pandan: ['pandan'],
  durian: ['durian'],
};

export const normalize = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

/** All words to look for when checking a typed allergy. */
export function termsFor(name) {
  const n = normalize(name);
  const base = n.endsWith('s') ? n.slice(0, -1) : n;
  return [...new Set([n, base, ...(SYNONYMS[n] ?? []), ...(SYNONYMS[base] ?? [])])].filter((t) => t.length >= 2);
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whole-word, case-insensitive search for any of the terms. */
export function textMentions(text, terms) {
  const t = normalize(text);
  return terms.some((term) => new RegExp(`(^|[^a-z])${escapeRe(term)}(s|es)?([^a-z]|$)`, 'i').test(t));
}

// ---------- Clarifications for listed allergies ----------
// "Which ones affect you?": a dish ingredient is only ignored when its text clearly names
// a food the person unticked AND none they kept. Unclear text is still flagged.
export const SUBTYPES = {
  shellfish: [
    { id: 'prawn', label: 'Prawns / shrimp', words: ['prawn', 'shrimp', 'udang'] },
    { id: 'crab', label: 'Crab', words: ['crab', 'ketam'] },
    { id: 'paste', label: 'Shrimp paste (belacan, heh ko)', words: ['belacan', 'shrimp paste', 'prawn paste', 'heh ko', 'hae ko', 'petis'] },
  ],
  tree_nut: [
    { id: 'cashew', label: 'Cashew', words: ['cashew', 'gajus'] },
    { id: 'almond', label: 'Almond', words: ['almond', 'badam'] },
    { id: 'candlenut', label: 'Candlenut (buah keras)', words: ['candlenut', 'buah keras'] },
  ],
  mollusc: [
    { id: 'cockle', label: 'Cockles', words: ['cockle', 'kerang'] },
    { id: 'squid', label: 'Squid', words: ['squid', 'sotong'] },
    { id: 'oyster', label: 'Oyster sauce', words: ['oyster'] },
  ],
  fish: [
    { id: 'fish', label: 'Fish (flesh, fish cake, fish paste)', words: ['fish', 'mackerel', 'ikan'] },
    { id: 'anchovy', label: 'Anchovies (ikan bilis)', words: ['anchovy', 'anchovies', 'ikan bilis'] },
    { id: 'fishsauce', label: 'Fish sauce (budu)', words: ['fish sauce', 'budu'] },
  ],
  dairy: [
    { id: 'milk', label: 'Milk (fresh, condensed, evaporated, yoghurt)', words: ['milk', 'condensed', 'evaporated', 'susu', 'yoghurt', 'yogurt', 'ice cream', 'buttermilk'] },
    { id: 'ghee', label: 'Ghee / butter / margarine', words: ['ghee', 'butter', 'minyak sapi', 'margarine'] },
  ],
};
export const NOTE_MAX = 120;

/**
 * Which subtypes a piece of ingredient text names. Longer phrases are matched first and
 * removed, so "shrimp paste" counts as paste, not as shrimp.
 */
export function namedSubtypes(text, subs) {
  let t = ` ${normalize(text)} `;
  const pairs = subs.flatMap((st) => st.words.map((w) => ({ st, w }))).sort((a, b) => b.w.length - a.w.length);
  const found = new Set();
  for (const { st, w } of pairs) {
    const re = new RegExp(`(^|[^a-z])${escapeRe(w)}(s|es)?(?=[^a-z]|$)`, 'gi');
    if (re.test(t)) { found.add(st); t = t.replace(re, '$1 '); }
  }
  return subs.filter((st) => found.has(st));
}
