// The ONLY place that decides colours. Curated and AI dishes both pass through here.
import { ALLERGENS, DIETS, MEAT, HEALTH, TAGS, SUBTYPES, isSevere, byId, termsFor, textMentions, namedSubtypes } from './taxonomy.js';

export const RANK = { green: 0, amber: 1, red: 2 };
export const VERDICT_UI = {
  green: { word: 'No known conflicts' },
  amber: { word: 'Check first' },
  red:   { word: 'Avoid' },
};

// Vendor questions are shown most-dangerous first: allergies, then diet, then health.
export const ASK_PRIORITY = { allergy: 0, diet: 1, health: 2 };
const ask = (priority, ms, en) => ({ priority, ms, en });
const HALAL_ASK = () => ask(ASK_PRIORITY.diet, 'Adakah gerai ini ada sijil halal?', 'Is this stall halal-certified?');

const worst = (a, b) => (RANK[b] > RANK[a] ? b : a);
const tagLabel = (tag) => TAGS[tag]?.label ?? tag;

/**
 * @param dish    { contains:[{tag,item}], mayContain:[{tag,item,note}], health:{sugar,sodium,cholesterol}, source }
 * @param profile { allergens:[{id,severity}], diets:[id], health:[id] }
 * @returns { color, reasons:[{level,kind,text,tag?}], notes:[string], asks:[{ms,en}] }
 */
export function getVerdict(dish, profile) {
  const reasons = [];
  const notes = [];
  const asks = [];
  const contains = dish.contains ?? [];
  const mayContain = dish.mayContain ?? [];

  const findIn = (list, tags) => list.filter((x) => tags.includes(x.tag));

  // 1. Allergens: standard recipe -> red, hidden/variable -> amber.
  let hasSevereAllergy = false;
  for (const a of profile.allergens ?? []) {
    const allergen = byId(ALLERGENS, a.id);
    if (!allergen) continue;
    const severe = isSevere(a.severity);
    if (severe) hasSevereAllergy = true;
    // Clarification: "only some of these affect me". Skip a hit only when it clearly names
    // unticked foods and none of the ticked ones; unclear text is kept (strict by default).
    const keep = (hit) => {
      const only = a.only;
      const subs = SUBTYPES[a.id];
      if (!subs || !Array.isArray(only) || only.length >= subs.length) return true;
      const named = namedSubtypes(hit.item, subs);
      if (named.length === 0) return true;
      if (named.some((st) => only.includes(st.id))) return true;
      const keptNames = subs.filter((st) => only.includes(st.id)).map((st) => st.label.split(' (')[0].toLowerCase());
      notes.push(`Not counted: ${hit.item}. You said only ${keptNames.join(' and ') || 'other kinds'} affect you.`);
      return false;
    };
    // Clarification: "small traces are OK" (mild allergies only). Hidden ingredients become a note.
    const tracesOk = a.tracesOk === true && !severe;

    for (const hit of findIn(contains, allergen.tags).filter(keep)) {
      reasons.push({ level: 'red', kind: 'allergen', tag: hit.tag,
        text: `Contains ${hit.item} (${allergen.label.toLowerCase()}). It's part of the usual recipe.` });
      asks.push(allergyAsk(hit.tag, severe));
    }
    for (const hit of findIn(mayContain, allergen.tags).filter(keep)) {
      if (tracesOk) {
        notes.push(`May contain a little ${allergen.label.toLowerCase()} (${hit.item}). You said small traces are OK.`);
        continue;
      }
      reasons.push({ level: 'amber', kind: 'allergen', tag: hit.tag,
        text: `Hidden ${allergen.label.toLowerCase()}: ${hit.item}. ${hit.note ?? ''}`.trim() });
      asks.push(allergyAsk(hit.tag, severe));
    }
  }

  // 1b. Typed (custom) allergies: search the dish's own words, since there is no tag for them.
  //     In the usual recipe -> red; hidden -> amber; not found -> we CAN'T check, so amber
  //     (severe / not sure) or a note (mild). Never a silent "no known conflicts".
  for (const c of profile.custom ?? []) {
    const name = String(c.name ?? '').trim();
    if (!name) continue;
    const severe = isSevere(c.severity);
    if (severe) hasSevereAllergy = true;
    const terms = termsFor(name);
    const inContains = contains.find((x) => textMentions(x.item, terms));
    const inMay = mayContain.find((x) => textMentions(`${x.item} ${x.note ?? ''}`, terms));
    const inText = textMentions(`${dish.name ?? ''} ${dish.description ?? ''}`, terms);
    if (inContains || inText) {
      reasons.push({ level: 'red', kind: 'custom', text: inContains
        ? `Contains ${inContains.item}, which matches your ${name} allergy. It's part of the usual recipe.`
        : `The usual recipe includes ${name}.` });
    } else if (inMay) {
      reasons.push({ level: 'amber', kind: 'custom', text: `May contain ${name}: ${inMay.item}. ${inMay.note ?? ''}`.trim() });
    } else if (severe) {
      reasons.push({ level: 'amber', kind: 'custom', text: `We can't check for ${name} in this dish. Our ingredient list doesn't cover it, so ask the vendor.` });
    } else {
      notes.push(`We can't check for ${name} in this dish. Ask the vendor if it matters.`);
    }
    if (inContains || inMay || inText || severe) asks.push(customAsk(name, severe));
  }

  // 2. Diets: same red/amber split.
  for (const id of profile.diets ?? []) {
    const diet = byId(DIETS, id);
    if (!diet) continue;
    for (const hit of findIn(contains, diet.tags)) {
      reasons.push({ level: 'red', kind: 'diet', tag: hit.tag,
        text: `Not ${diet.label.toLowerCase()}: usually made with ${hit.item}.` });
    }
    // Already red for "meat (type varies)": which meat it is adds nothing for this diet.
    const meatRed = findIn(contains, diet.tags).some((h) => h.tag === 'meat');
    for (const hit of findIn(mayContain, diet.tags)) {
      if (meatRed && MEAT.includes(hit.tag)) continue;
      reasons.push({ level: 'amber', kind: 'diet', tag: hit.tag,
        text: `May not be ${diet.label.toLowerCase()}: ${hit.item}. ${hit.note ?? ''}`.trim() });
      asks.push(tagAsk(hit.tag));
    }
  }
  if ((profile.diets ?? []).includes('halal')) {
    notes.push('Halal status depends on the stall. Look for a JAKIM / MUIS halal certificate.');
    asks.push(HALAL_ASK());
  }

  // 3. Health goals: never worse than amber, and only "high" triggers.
  for (const id of profile.health ?? []) {
    const goal = byId(HEALTH, id);
    if (!goal) continue;
    if (dish.health?.[goal.field] === 'high') {
      reasons.push({ level: 'amber', kind: 'health',
        text: `High in ${goal.field}. ${goal.advice}` });
      asks.push(ask(ASK_PRIORITY.health, goal.ms, goal.advice));
    }
  }

  let color = reasons.reduce((c, r) => worst(c, r.level), 'green');

  // 4. AI dishes are never green.
  if (dish.source === 'ai' && color === 'green') {
    color = 'amber';
    reasons.push({ level: 'amber', kind: 'info',
      text: 'This dish is not in our verified list. The AI found no conflicts, but please confirm with the vendor.' });
  }

  // 5. Cross-contact note for severe allergies on green cards.
  if (color === 'green' && hasSevereAllergy) {
    notes.push('Cross-contact is possible (shared woks, oil, utensils). Confirm with the vendor.');
    asks.push(ask(ASK_PRIORITY.allergy, 'Adakah kuali dan minyak yang sama digunakan untuk makanan lain?',
      'Do you use the same wok and oil for other dishes?'));
  }

  return { color, reasons, notes, asks: dedupeAsks(asks) };
}

function allergyAsk(tag, severe) {
  const ms = TAGS[tag]?.ms ?? tag;
  return {
    priority: ASK_PRIORITY.allergy,
    ms: `${severe ? `Saya ada alahan teruk kepada ${ms}` : `Saya tidak boleh makan ${ms}`}. Adakah makanan ini ada ${ms}?`,
    en: `${severe ? 'I have a serious allergy to' : "I can't eat"} ${tagLabel(tag)}. Does this dish contain any?`,
  };
}

function customAsk(name, severe) {
  return {
    priority: ASK_PRIORITY.allergy,
    ms: `${severe ? `Saya ada alahan teruk kepada ${name}` : `Saya tidak boleh makan ${name}`}. Adakah makanan ini ada ${name}?`,
    en: `${severe ? 'I have a serious allergy to' : "I can't eat"} ${name}. Does this dish contain any?`,
  };
}

function tagAsk(tag) {
  const ms = TAGS[tag]?.ms ?? tag;
  return ask(ASK_PRIORITY.diet, `Adakah makanan ini ada ${ms}?`, `Does this dish contain ${tagLabel(tag)}?`);
}

/** Remove repeated questions, then sort most-dangerous first (stable within a priority). */
export function dedupeAsks(asks) {
  const seen = new Set();
  return asks
    .filter((a) => (seen.has(a.ms) ? false : (seen.add(a.ms), true)))
    .map((a, i) => ({ a, i }))
    .sort((x, y) => (x.a.priority ?? 9) - (y.a.priority ?? 9) || x.i - y.i)
    .map(({ a }) => a);
}

/** Used when a dish can't be checked at all: ask about everything in the profile(s). */
export function profileAsks(profiles) {
  const asks = [];
  for (const p of profiles) {
    for (const a of p.allergens ?? []) {
      for (const tag of byId(ALLERGENS, a.id)?.tags ?? []) asks.push(allergyAsk(tag, isSevere(a.severity)));
    }
    for (const c of p.custom ?? []) if (c.name) asks.push(customAsk(c.name, isSevere(c.severity)));
    for (const id of p.diets ?? []) {
      if (id === 'halal') asks.push(HALAL_ASK());
      for (const tag of byId(DIETS, id)?.tags ?? []) asks.push(tagAsk(tag));
    }
  }
  return dedupeAsks(asks);
}

/** Group Table Mode: run getVerdict once per person. */
export function getGroupVerdict(dish, profiles) {
  const people = profiles.map((p) => ({ profile: p, verdict: getVerdict(dish, p) }));
  const color = people.reduce((c, x) => worst(c, x.verdict.color), 'green');
  const asks = dedupeAsks(people.flatMap((x) => x.verdict.asks));
  return { color, people, asks };
}
