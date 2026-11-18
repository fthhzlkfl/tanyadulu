import { useState } from 'react';
import { newProfile } from '../lib/store.js';
import { AllergenPicker, DietHealthPicker, NameAvatar } from './Pickers.jsx';
import { DisclaimerText } from './Disclaimer.jsx';

export default function Onboarding({ state, update }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState(() => newProfile());

  const finish = () => {
    const p = { ...profile, name: profile.name.trim() || 'Me' };
    update({ onboarded: true, profiles: [p], activeId: p.id, groupIds: [p.id] });
  };

  const steps = [
    {
      title: 'Selamat datang! 👋',
      body: (
        <div className="stack">
          <p className="lead">
            Check any Malaysian or Singaporean dish against your allergies, diet and health goals.
            No account needed.
          </p>
          <div className="field">
            <span>Text size</span>
            <div className="seg" role="radiogroup" aria-label="Text size">
              {['normal', 'large'].map((s) => (
                <button key={s} type="button" role="radio" aria-checked={state.textSize === s}
                  className={state.textSize === s ? 'on' : ''} onClick={() => update({ textSize: s })}>
                  {s === 'normal' ? 'Normal' : 'Large'}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
      next: "Let's start",
    },
    { title: 'Before you start', body: <DisclaimerText />, next: 'I understand' },
    { title: 'Who is this profile for?', body: <NameAvatar profile={profile} onChange={setProfile} />, next: 'Next' },
    { title: 'Any food allergies?', body: <AllergenPicker profile={profile} onChange={setProfile} />,
      next: profile.allergens.length + (profile.custom?.length ?? 0) ? 'Next' : 'No allergies, next' },
    { title: 'Diet and health', body: <DietHealthPicker profile={profile} onChange={setProfile} />, next: 'Done' },
  ];
  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <main className="page onboarding">
      <div className="progress" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((_, i) => <span key={i} className={i <= step ? 'on' : ''} />)}
      </div>
      <h1>{s.title}</h1>
      {s.body}
      <div className="actions">
        {step > 0 && <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>Back</button>}
        <button type="button" className="btn primary" onClick={() => (last ? finish() : setStep(step + 1))}>{s.next}</button>
      </div>
    </main>
  );
}
