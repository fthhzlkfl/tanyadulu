import { ALLERGENS, AVATARS, DIETS, HEALTH, SEVERITIES } from '../lib/taxonomy.js';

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
      <p className="hint">Allergy not listed? This app can't check it yet. Always ask the vendor.</p>
      {profile.allergens.length > 0 && (
        <div className="stack">
          <p className="hint"><strong>Optional:</strong> how bad is the reaction? If you're not sure, we'll be strict.</p>
          {profile.allergens.map((sel) => {
            const a = ALLERGENS.find((x) => x.id === sel.id);
            return (
              <fieldset key={sel.id} className="severity">
                <legend>{a.emoji} {a.label}</legend>
                {SEVERITIES.map((s) => (
                  <label key={s.id} className="radio">
                    <input type="radio" name={`sev-${sel.id}`} checked={(sel.severity ?? 'unsure') === s.id}
                      onChange={() => setSeverity(sel.id, s.id)} />
                    {s.label}
                  </label>
                ))}
              </fieldset>
            );
          })}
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
    ...profile.diets.map((d) => DIETS.find((x) => x.id === d)?.label),
    ...profile.health.map((h) => HEALTH.find((x) => x.id === h)?.label),
  ].filter(Boolean);
  return <span className="muted">{parts.length ? parts.join(' · ') : 'Nothing selected'}</span>;
}
