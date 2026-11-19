import { useState } from 'react';
import { ALLERGENS, DIETS, HEALTH, SEVERITIES, SUBTYPES, NOTE_MAX, isSevere, byId } from '../lib/taxonomy.js';
import { ProfileEditor } from './Settings.jsx';

const severityLabel = (sev) => ({ severe: 'Severe', mild: 'Mild', unsure: 'Not sure (treated as severe)' })[sev ?? 'unsure'];

/** One line describing what the person clarified about an allergy. */
function clarifySummary(sel) {
  const parts = [];
  const subs = SUBTYPES[sel.id];
  if (subs && Array.isArray(sel.only) && sel.only.length < subs.length) {
    parts.push(`Only: ${subs.filter((s) => sel.only.includes(s.id)).map((s) => s.label.split(' (')[0]).join(', ')}`);
  }
  if (sel.tracesOk && !isSevere(sel.severity)) parts.push('Small traces are OK');
  return parts.join(' · ');
}

/** Inline editor for one listed allergy's clarifications. */
function Clarify({ sel, onSave, onCancel }) {
  const subs = SUBTYPES[sel.id];
  const allergen = byId(ALLERGENS, sel.id);
  const [severity, setSeverity] = useState(sel.severity ?? 'unsure');
  const [only, setOnly] = useState(Array.isArray(sel.only) ? sel.only : subs?.map((s) => s.id) ?? null);
  const [tracesOk, setTracesOk] = useState(!!sel.tracesOk);
  const [note, setNote] = useState(sel.note ?? '');
  const mild = severity === 'mild';
  const toggle = (id) => setOnly((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const noneTicked = subs && only.length === 0;

  return (
    <div className="clarify">
      <fieldset className="severity">
        <legend>How bad is your {allergen.label.toLowerCase()} reaction?</legend>
        {SEVERITIES.map((s) => (
          <label key={s.id} className="radio">
            <input type="radio" name={`cl-sev-${sel.id}`} checked={severity === s.id} onChange={() => setSeverity(s.id)} />
            {s.label}
          </label>
        ))}
      </fieldset>

      {subs && (
        <fieldset className="severity">
          <legend>Which ones affect you?</legend>
          {subs.map((st) => (
            <label key={st.id} className="radio">
              <input type="checkbox" checked={only.includes(st.id)} onChange={() => toggle(st.id)} />
              {st.label}
            </label>
          ))}
          {noneTicked && <p className="hint">Tick at least one, or remove this allergy instead.</p>}
          <p className="hint">If a dish's ingredient is unclear, we still warn you.</p>
        </fieldset>
      )}

      <label className={`radio traces ${mild ? '' : 'is-off'}`}>
        <input type="checkbox" checked={tracesOk && mild} disabled={!mild} onChange={(e) => setTracesOk(e.target.checked)} />
        Small traces are OK (hidden or possible ingredients become a note)
      </label>
      {!mild && <p className="hint">Only for mild allergies. Severe and "not sure" always warn about traces.</p>}

      <label className="field">
        <span>Note for yourself (optional)</span>
        <input value={note} maxLength={NOTE_MAX} placeholder="e.g. EpiPen in my bag" onChange={(e) => setNote(e.target.value)} />
      </label>

      <div className="actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn primary" disabled={noneTicked}
          onClick={() => onSave({
            ...sel, severity,
            only: subs && only.length < subs.length ? only : undefined,
            tracesOk: mild && tracesOk ? true : undefined,
            note: note.trim() || undefined,
          })}>
          Save
        </button>
      </div>
    </div>
  );
}

export default function ProfilePage({ state, update, onBack }) {
  const { profiles } = state;
  const active = profiles.find((p) => p.id === state.activeId) ?? profiles[0];
  const [clarifying, setClarifying] = useState(null); // allergen id
  const [editing, setEditing] = useState(false);

  const saveProfile = (p) => update((s) => ({ profiles: s.profiles.map((x) => (x.id === p.id ? p : x)) }));
  const saveAllergy = (next) => {
    saveProfile({ ...active, allergens: active.allergens.map((a) => (a.id === next.id ? next : a)) });
    setClarifying(null);
  };

  if (editing) {
    return (
      <main className="page">
        <h1>Edit {active.name}</h1>
        <ProfileEditor initial={active} onSave={(p) => { saveProfile(p); setEditing(false); }} onCancel={() => setEditing(false)} />
      </main>
    );
  }

  const custom = active.custom ?? [];
  const nothing = active.allergens.length + custom.length === 0;

  return (
    <main className="page profile-page">
      <button type="button" className="btn ghost" style={{ alignSelf: 'flex-start' }} onClick={onBack}>Back</button>
      <div className="profile-head">
        <span className="profile-avatar" aria-hidden="true">{active.avatar}</span>
        <div>
          <h1>{active.name}</h1>
          <p className="muted">Saved only on this phone.</p>
        </div>
      </div>

      {profiles.length > 1 && (
        <div className="chips" aria-label="Switch person">
          {profiles.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === active.id} className={`chip ${p.id === active.id ? 'on' : ''}`}
              onClick={() => { update({ activeId: p.id }); setClarifying(null); }}>
              {p.avatar} {p.name}
            </button>
          ))}
        </div>
      )}

      <section className="label-panel profile-label" aria-labelledby="pf-allergies">
        <div className="profile-section">
          <h2 id="pf-allergies">Allergies</h2>
          {nothing && <p className="muted">No allergies saved. Add them with Edit profile.</p>}
          <ul className="profile-list">
            {active.allergens.map((sel) => {
              const a = byId(ALLERGENS, sel.id);
              const summary = clarifySummary(sel);
              return (
                <li key={sel.id}>
                  <div className="profile-row-head">
                    <div>
                      <strong>{a.emoji} {a.label}</strong>
                      <p className="muted">{severityLabel(sel.severity)}</p>
                      {summary && <p>{summary}</p>}
                      {sel.note && <p className="profile-note">Note: {sel.note}</p>}
                    </div>
                    {clarifying !== sel.id && (
                      <button type="button" className="btn ghost" aria-label={`Clarify ${a.label}`} onClick={() => setClarifying(sel.id)}>
                        Clarify
                      </button>
                    )}
                  </div>
                  {clarifying === sel.id && <Clarify sel={sel} onSave={saveAllergy} onCancel={() => setClarifying(null)} />}
                </li>
              );
            })}
            {custom.map((c) => (
              <li key={`c-${c.name}`}>
                <strong>{c.name}</strong>
                <p className="muted">{severityLabel(c.severity)} · typed by you, checked by word</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="profile-section">
          <h2>Diet</h2>
          <p>{active.diets.length ? active.diets.map((d) => byId(DIETS, d)?.label).join(', ') : 'None'}</p>
        </div>
        <div className="profile-section">
          <h2>Health goals</h2>
          <p>{active.health.length ? active.health.map((h) => byId(HEALTH, h)?.label).join(', ') : 'None'}</p>
        </div>
      </section>

      <button type="button" className="btn primary big" onClick={() => setEditing(true)}>Edit profile</button>
    </main>
  );
}
