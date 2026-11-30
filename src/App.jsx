import { useEffect, useState } from 'react';
import { useStore } from './lib/store.js';
import Onboarding from './components/Onboarding.jsx';
import Home from './components/Home.jsx';
import Settings from './components/Settings.jsx';
import ProfilePage from './components/ProfilePage.jsx';
import { DisclaimerText } from './components/Disclaimer.jsx';
import { IconInfo, IconSettings } from './components/Icons.jsx';
import { useDialog } from './lib/useDialog.js';

function AboutModal({ onClose }) {
  const ref = useDialog(onClose);
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="about-title" ref={ref}
        onClick={(e) => e.stopPropagation()}>
        <h2 id="about-title">About TanyaDulu</h2>
        <DisclaimerText />
        <p className="muted">
          The dish list is checked against its sources every week by AutoVerify.{' '}
          <a href="/verify.html">See the latest data check</a>.
        </p>
        <button type="button" className="btn primary wide" onClick={onClose}>OK</button>
      </div>
    </div>
  );
}

export default function App() {
  const [state, update, reset] = useStore();
  const [view, setView] = useState('home'); // home | profile | settings
  const me = state.profiles.find((p) => p.id === state.activeId) ?? state.profiles[0];
  const [info, setInfo] = useState(false);

  useEffect(() => { document.documentElement.dataset.size = state.textSize; }, [state.textSize]);

  return (
    <>
      <header className="topbar">
        <button type="button" className="brand" onClick={() => setView('home')}>
          TanyaDulu
          <span className="tagline">ask first</span>
        </button>
        {state.onboarded && (
          <nav className="topbar-actions">
            <button type="button" className="icon-btn avatar-btn-top" aria-label="My profile" onClick={() => setView('profile')}>
              <span aria-hidden="true">{me?.avatar ?? '🙂'}</span>
            </button>
            <button type="button" className="icon-btn" aria-label="About this app" onClick={() => setInfo(true)}><IconInfo size={24} /></button>
            <button type="button" className="icon-btn" aria-label="Settings" onClick={() => setView('settings')}><IconSettings size={24} /></button>
          </nav>
        )}
      </header>

      {!state.onboarded ? (
        <Onboarding state={state} update={update} />
      ) : view === 'profile' ? (
        <ProfilePage state={state} update={update} onBack={() => setView('home')} />
      ) : view === 'settings' ? (
        <Settings state={state} update={update} reset={() => { reset(); setView('home'); }} onBack={() => setView('home')} />
      ) : (
        <Home state={state} update={update} />
      )}

      {info && <AboutModal onClose={() => setInfo(false)} />}
    </>
  );
}
