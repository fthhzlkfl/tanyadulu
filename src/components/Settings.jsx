import { useState } from 'react';
import { MAX_PROFILES } from '../lib/taxonomy.js';
import { newProfile } from '../lib/store.js';
import { AllergenPicker, DietHealthPicker, NameAvatar, ProfileSummary } from './Pickers.jsx';
import { DisclaimerText } from './Disclaimer.jsx';

export function ProfileEditor({ initial, onSave, onCancel, onDelete }) {
  const [p, setP] = useState(initial);
  return (
    <div className="stack panel">
      <NameAvatar profile={p} onChange={setP} />
      <h3>Allergies</h3>
      <AllergenPicker profile={p} onChange={setP} />
      <DietHealthPicker profile={p} onChange={setP} />
      <div className="actions">
        {onDelete && <button type="button" className="btn danger" onClick={onDelete}>Delete</button>}
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn primary" onClick={() => onSave({ ...p, name: p.name.trim() || 'Friend' })}>Save</button>
      </div>
    </div>
  );
}

export default function Settings({ state, update, reset, onBack }) {
  const [editing, setEditing] = useState(null); // profile id | 'new' | null
  const { profiles } = state;

  const save = (p) => {
    const exists = profiles.some((x) => x.id === p.id);
    update((s) => ({
      profiles: exists ? s.profiles.map((x) => (x.id === p.id ? p : x)) : [...s.profiles, p],
      groupIds: exists ? s.groupIds : [...s.groupIds, p.id],
    }));
    setEditing(null);
  };
  const remove = (id) => {
    if (profiles.length <= 1) return;
    if (!window.confirm('Delete this profile?')) return;
    update((s) => {
      const rest = s.profiles.filter((x) => x.id !== id);
      return { profiles: rest, activeId: s.activeId === id ? rest[0].id : s.activeId, groupIds: s.groupIds.filter((x) => x !== id) };
    });
    setEditing(null);
  };

  return (
    <main className="page">
      <button type="button" className="btn ghost" onClick={onBack}>← Back</button>
      <h1>Settings</h1>

      <section className="stack">
        <h2>Profiles</h2>
        <p className="muted">Up to {MAX_PROFILES} people, like family or friends. Use them with Group Table mode.</p>
        {profiles.map((p) =>
          editing === p.id ? (
            <ProfileEditor key={p.id} initial={p} onSave={save} onCancel={() => setEditing(null)}
              onDelete={profiles.length > 1 ? () => remove(p.id) : null} />
          ) : (
            <button key={p.id} type="button" className="profile-row" onClick={() => setEditing(p.id)}>
              <span className="profile-avatar" aria-hidden="true">{p.avatar}</span>
              <span className="stack-tight"><strong>{p.name}</strong><ProfileSummary profile={p} /></span>
              <span aria-hidden="true">✏️</span>
            </button>
          ),
        )}
        {editing === 'new' ? (
          <ProfileEditor initial={newProfile('', '😎')} onSave={save} onCancel={() => setEditing(null)} />
        ) : (
          profiles.length < MAX_PROFILES && (
            <button type="button" className="btn ghost wide" onClick={() => setEditing('new')}>＋ Add a person</button>
          )
        )}
      </section>

      <section className="stack">
        <h2>Text size</h2>
        <div className="seg" role="radiogroup" aria-label="Text size">
          {['normal', 'large'].map((s) => (
            <button key={s} type="button" role="radio" aria-checked={state.textSize === s}
              className={state.textSize === s ? 'on' : ''} onClick={() => update({ textSize: s })}>
              {s === 'normal' ? 'Normal' : 'Large'}
            </button>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>About & privacy</h2>
        <DisclaimerText />
      </section>

      <section className="stack">
        <h2>Reset</h2>
        <button type="button" className="btn danger"
          onClick={() => window.confirm('Delete all profiles and settings on this device? This cannot be undone.') && reset()}>
          Reset all data
        </button>
      </section>
    </main>
  );
}
