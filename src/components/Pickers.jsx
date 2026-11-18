import { useState } from 'react';
import { ALLERGENS, AVATARS, DIETS, HEALTH, SEVERITIES, MAX_CUSTOM_ALLERGIES, fixedAllergenFor, normalize } from '../lib/taxonomy.js';

const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export function NameAvatar({ profile, onChange }) {
  return (
    <div className="stack">
      <label className="field">
        <span>Name</span>
        <input
          value={profile.name}
          maxLength={20}
          placeholder="e.g. Me, Sarah, Dad"
          onChange={(e) => onChange({ ...profile, name: e.target.value })}
        />
      </label>
      <div className="field">
        <span>Pick an icon</span>
        <div className="avatar-grid" role="radiogroup" aria-label="Profile icon">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={profile.avatar === a}
              className={`avatar-btn ${profile.avatar === a ? 'on' : ''}`}
              onClick={() => onChange({ ...profile, avatar: a })}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AllergenPicker({ profile, onChange }) {
  const [typed, setTyped] = useState('');
  const [msg, setMsg] = useState('');
  const custom = profile.custom ?? [];
  const selected = profile.allergens.map((a) => a.id);
  const flip = (id) =>
    onChange({
      ...profile,
      allergens: selected.includes(id)
        ? profile.allergens.filter((a) => a.id !== id)
        : [...profile.allergens, { id, severity: 'unsure' }],
    });
  const setSeverity = (id, severity) =>
    onChange({ ...profile, allergens: profile.allergens.map((a) => (a.id === id ? { ...a, severity } : a)) });
  const setCustomSeverity = (name, severity) =>
    onChange({ ...profile, custom: custom.map((c) => (c.name === name ? { ...c, severity } : c)) });
  const removeCustom = (name) => onChange({ ...profile, custom: custom.filter((c) => c.name !== name) });

  const addTyped = (e) => {
    e.preventDefault();
    const name = typed.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (name.length < 2) { setMsg('Type at least 2 letters.'); return; }
    const fixed = fixedAllergenFor(name);
    if (fixed) {
      const label = ALLERGENS.find((a) => a.id === fixed).label;
      if (!selected.includes(fixed)) flip(fixed);
      setMsg(`"${name}" is on the list, so we ticked ${label}.`);
    } else if (custom.some((c) => normalize(c.name) === normalize(name))) {
      setMsg(`${name} is already added.`);
    } else if (custom.length >= MAX_CUSTOM_ALLERGIES) {
      setMsg(`You can add up to ${MAX_CUSTOM_ALLERGIES} of your own.`);
      return;
    } else {
      onChange({ ...profile, custom: [...custom, { name, severity: 'unsure' }] });
      setMsg(`Added ${name}.`);
    }
    setTyped('');
  };

  const severityRows = [
    ...profile.allergens.map((sel) => {
      const a = ALLERGENS.find((x) => x.id === sel.id);
      return { key: sel.id, title: `${a.emoji} ${a.label}`, value: sel.severity, set: (v) => setSeverity(sel.id, v) };
    }),
    ...custom.map((c) => ({ key: `c-${c.name}`, title: c.name, value: c.severity, set: (v) => setCustomSeverity(c.name, v) })),
  ];

  return (
    <div className="stack">
      <div className="tile-grid">
        {ALLERGENS.map((a) => (
          <button key={a.id} type="button" aria-pressed={selected.includes(a.id)}
            className={`tile ${selected.includes(a.id) ? 'on' : ''}`} onClick={() => flip(a.id)}>
            <span className="tile-emoji" aria-hidden="true">{a.emoji}</span>{a.label}
          </button>
        ))}
      </div>

      <form className="custom-allergy" onSubmit={addTyped}>
        <label htmlFor="custom-allergy">Allergy not listed? Type it</label>
        <div className="custom-row">
          <input id="custom-allergy" value={typed} maxLength={30} autoComplete="off"
            placeholder="e.g. durian, MSG, coconut" onChange={(e) => { setTyped(e.target.value); setMsg(''); }} />
          <button type="submit" className="btn">Add</button>
        </div>
        <p className="hint" role="status">{msg}</p>
      </form>

      {custom.length > 0 && (
        <ul className="custom-list" aria-label="Your own allergies">
          {custom.map((c) => (
            <li key={c.name}>
              <span>{c.name}</span>
              <button type="button" className="btn ghost" aria-label={`Remove ${c.name}`} onClick={() => removeCustom(c.name)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      {custom.length > 0 && (
        <p className="hint">We look for these words in each dish's ingredients. If a dish's list doesn't cover one, we'll say so and give you a question for the vendor.</p>
      )}

      {severityRows.length > 0 && (
        <div className="stack">
          <p className="hint"><strong>Optional:</strong> how bad is the reaction? If you're not sure, we'll be strict.</p>
          {severityRows.map((row) => (
            <fieldset key={row.key} className="severity">
              <legend>{row.title}</legend>
              {SEVERITIES.map((s) => (
                <label key={s.id} className="radio">
                  <input type="radio" name={`sev-${row.key}`} checked={(row.value ?? 'unsure') === s.id}
                    onChange={() => row.set(s.id)} />
                  {s.label}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      )}
    </div>
  );
}

export function DietHealthPicker({ profile, onChange }) {
  return (
    <div className="stack">
      <h3>Diet</h3>
      <div className="tile-grid">
        {DIETS.map((d) => (
          <button key={d.id} type="button" aria-pressed={profile.diets.includes(d.id)}
            className={`tile ${profile.diets.includes(d.id) ? 'on' : ''}`}
            onClick={() => onChange({ ...profile, diets: toggle(profile.diets, d.id) })}>
            <span className="tile-emoji" aria-hidden="true">{d.emoji}</span>{d.label}
          </button>
        ))}
      </div>
      <h3>Health goals</h3>
      <div className="tile-grid">
        {HEALTH.map((h) => (
          <button key={h.id} type="button" aria-pressed={profile.health.includes(h.id)}
            className={`tile ${profile.health.includes(h.id) ? 'on' : ''}`}
            onClick={() => onChange({ ...profile, health: toggle(profile.health, h.id) })}>
            <span className="tile-emoji" aria-hidden="true">{h.emoji}</span>{h.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProfileSummary({ profile }) {
  const parts = [
    ...profile.allergens.map((a) => ALLERGENS.find((x) => x.id === a.id)?.label),
    ...(profile.custom ?? []).map((c) => c.name),
    ...profile.diets.map((d) => DIETS.find((x) => x.id === d)?.label),
    ...profile.health.map((h) => HEALTH.find((x) => x.id === h)?.label),
  ].filter(Boolean);
  return <span className="muted">{parts.length ? parts.join(' · ') : 'Nothing selected'}</span>;
}
