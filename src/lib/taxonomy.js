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

const MEAT = ['pork', 'lard', 'beef', 'chicken', 'mutton', 'fish', 'shellfish', 'mollusc'];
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
