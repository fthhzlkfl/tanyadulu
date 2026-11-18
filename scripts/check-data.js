// Validates src/data/dishes.json. Run: npm run check-data
// Errors fail the check; warnings (missing sources / unverified) are reminders for the spot-check.
import { readFileSync } from 'node:fs';
import { TAG_IDS, HEALTH_LEVELS } from '../src/lib/taxonomy.js';

const dishes = JSON.parse(readFileSync(new URL('../src/data/dishes.json', import.meta.url), 'utf8'));
const errors = [];
const warnings = [];
const ids = new Set();

for (const d of dishes) {
  const at = d.id ?? d.name ?? '(no id)';
  for (const f of ['id', 'name', 'cuisine', 'description']) if (!d[f]) errors.push(`${at}: missing ${f}`);
  if (ids.has(d.id)) errors.push(`${at}: duplicate id`);
  ids.add(d.id);
  if (!Array.isArray(d.aliases)) errors.push(`${at}: aliases must be an array`);
  for (const key of ['contains', 'mayContain']) {
    if (!Array.isArray(d[key])) { errors.push(`${at}: ${key} must be an array`); continue; }
    for (const x of d[key]) {
      if (!TAG_IDS.includes(x.tag)) errors.push(`${at}: unknown tag "${x.tag}" in ${key}`);
      if (!x.item) errors.push(`${at}: ${key} entry for "${x.tag}" has no item`);
      if (key === 'mayContain' && !x.note) warnings.push(`${at}: mayContain "${x.tag}" has no explanation note`);
    }
  }
  for (const f of ['sugar', 'sodium', 'cholesterol']) {
    if (!HEALTH_LEVELS.includes(d.health?.[f])) errors.push(`${at}: health.${f} must be one of ${HEALTH_LEVELS}`);
  }
  if (d.source !== 'curated') errors.push(`${at}: source must be "curated"`);
  if (!Array.isArray(d.sources) || d.sources.length === 0) warnings.push(`${at}: no sources yet (run scripts/add_sources.py)`);
  else if (!d.verified) warnings.push(`${at}: has sources but not spot-checked yet (set "verified": true)`);
}

console.log(`Checked ${dishes.length} dishes.`);
warnings.forEach((w) => console.log(`  warn  ${w}`));
errors.forEach((e) => console.log(`  ERROR ${e}`));
const verified = dishes.filter((d) => d.verified).length;
console.log(`\n${errors.length} errors, ${warnings.length} warnings, ${verified}/${dishes.length} verified.`);
process.exit(errors.length ? 1 : 0);
