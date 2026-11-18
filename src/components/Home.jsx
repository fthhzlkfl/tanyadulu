import { useEffect, useRef, useState } from 'react';
import { searchDishes, dishById } from '../lib/search.js';

const POPULAR = ['nasi-lemak', 'char-kway-teow', 'curry-laksa', 'chicken-rice', 'roti-canai', 'satay'];
import { profileAsks } from '../lib/verdict.js';
import Result from './Result.jsx';
import VendorScreen from './VendorScreen.jsx';
import { IconAsk, IconHourglass, IconMic, IconSearchAI, IconStop, VerdictMark } from './Icons.jsx';

const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

function useVoice(onText) {
  const [listening, setListening] = useState(false);
  const rec = useRef(null);
  const start = () => {
    if (!SpeechRecognition) return;
    const r = new SpeechRecognition();
    r.lang = 'en-MY';
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => onText(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };
  const stop = () => rec.current?.stop();
  return { supported: Boolean(SpeechRecognition), listening, start, stop };
}

export default function Home({ state, update }) {
  const [query, setQuery] = useState('');
  // A link like /#d=nasi-lemak opens that dish directly (handy for demos and sharing).
  const [dish, setDish] = useState(() => {
    const id = typeof location !== 'undefined' && new URLSearchParams(location.hash.slice(1)).get('d');
    return (id && dishById(id)) || null;
  });
  const [ai, setAi] = useState({ status: 'idle' }); // idle | loading | failed
  const [showFallbackVendor, setShowFallbackVendor] = useState(false);
  const voice = useVoice((text) => { setQuery(text); setDish(null); setAi({ status: 'idle' }); });
  const resultRef = useRef(null);
  const failRef = useRef(null);

  const { profiles, groupMode } = state;
  const active = profiles.find((p) => p.id === state.activeId) ?? profiles[0];
  const tableIds = state.groupIds.filter((id) => profiles.some((p) => p.id === id));
  const checking = groupMode ? profiles.filter((p) => tableIds.includes(p.id)) : [active];
  const suggestions = dish ? [] : searchDishes(query);

  useEffect(() => { if (ai.status === 'failed') failRef.current?.focus({ preventScroll: true }); }, [ai.status]);
  useEffect(() => { if (dish) resultRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }); }, [dish]);

  const pick = (d) => { setDish(d); setQuery(d.name); setAi({ status: 'idle' }); };
  const clear = () => { setDish(null); setQuery(''); setAi({ status: 'idle' }); };

  const checkWithAI = async () => {
    if (ai.status === 'loading') return; // no double taps: protects the free AI quota
    const name = query.trim();
    setAi({ status: 'loading' });
    try {
      const res = await fetch('/api/check-dish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }), // dish name only, never the profile
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || 'failed');
      if (!data.found) { setAi({ status: 'failed', reason: `We don't recognise "${name}" as a dish.` }); return; }
      setAi({ status: 'idle' });
      setDish(data);
    } catch (e) {
      setAi({ status: 'failed', reason: e.message && e.message !== 'failed' ? e.message : null });
    }
  };

  const toggleTable = (id) =>
    update({ groupIds: tableIds.includes(id) ? tableIds.filter((x) => x !== id) : [...tableIds, id] });

  return (
    <main className="page">
      {profiles.length > 1 && (
        <section className="who" aria-label="Who are you checking for?">
          <div className="who-row">
            <span className="muted">{groupMode ? 'At the table:' : 'Checking for:'}</span>
            <label className="switch">
              <input type="checkbox" checked={groupMode} onChange={(e) => update({ groupMode: e.target.checked })} />
              <span>Group Table</span>
            </label>
          </div>
          <div className="chips">
            {profiles.map((p) => {
              const on = groupMode ? tableIds.includes(p.id) : p.id === active.id;
              return (
                <button key={p.id} type="button" aria-pressed={on} className={`chip person-chip ${on ? 'on' : ''}`}
                  onClick={() => (groupMode ? toggleTable(p.id) : update({ activeId: p.id }))}>
                  {p.avatar} {p.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {!dish && (
        <header className="ask-head">
          <p className="kicker" lang="ms">Apa nak makan hari ni?</p>
          <h1>What are you about to order?</h1>
        </header>
      )}

      <div className="search" role="search">
        <label htmlFor="q" className="sr-only">Dish name</label>
        <input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="Type a dish, e.g. Laksa"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setDish(null); setAi({ status: 'idle' }); }}
        />
        {voice.supported && (
          <button type="button" className={`mic ${voice.listening ? 'on' : ''}`}
            aria-label={voice.listening ? 'Stop listening' : 'Say the dish name'}
            onClick={voice.listening ? voice.stop : voice.start}>
            {voice.listening ? <IconStop size={22} /> : <IconMic size={24} />}
          </button>
        )}
      </div>
      {voice.listening && <p className="hint">Listening… say the dish name.</p>}

      {!dish && suggestions.length > 0 && (
        <ul className="suggestions" aria-label="Matching dishes">
          {suggestions.map((d) => (
            <li key={d.id}>
              <button type="button" onClick={() => pick(d)}>
                <strong>{d.name}</strong> <span className="muted">{d.cuisine}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!dish && query.trim().length >= 2 && (
        <div className="ai-box">
          {suggestions.length === 0 && <p className="muted">"{query.trim()}" is not in our verified list.</p>}
          <button type="button" className="btn ghost ai-btn" onClick={checkWithAI} disabled={ai.status === 'loading'}>
            <IconSearchAI size={20} /> {suggestions.length ? 'None of these? ' : ''}Check "{query.trim()}" with AI (less reliable)
          </button>
        </div>
      )}

      {ai.status === 'loading' && (
        <div className="signboard pending" role="status" aria-live="polite">
          <div className="signboard-verdict">
            <span className="vmark vmark-plate pending" aria-hidden="true" style={{ '--vm': '42px' }}><IconHourglass size={24} /></span>
            <span>Checking</span>
          </div>
          <div className="signboard-dish">{query.trim()}</div>
          <p className="signboard-sub">Looking up typical recipes, usually a few seconds.</p>
        </div>
      )}

      {ai.status === 'failed' && (
        <section className="result">
          <div className="signboard amber" role="status" tabIndex={-1} ref={failRef}>
            <div className="signboard-verdict" style={{ fontSize: '1.7rem' }}>
              <VerdictMark color="amber" size={42} variant="plate" />
              <span>We couldn't check this dish</span>
            </div>
            <p className="signboard-sub" style={{ marginTop: '0.6rem' }}>
              {ai.reason ?? 'The AI check is unavailable right now.'} Ask the vendor before you order.
            </p>
          </div>
          {profileAsks(checking).length > 0 && (
            <button type="button" className="btn primary big" onClick={() => setShowFallbackVendor(true)}><IconAsk size={22} /> Ask the vendor</button>
          )}
          {showFallbackVendor && (
            <VendorScreen asks={profileAsks(checking)} dishName={query.trim()} onClose={() => setShowFallbackVendor(false)} />
          )}
        </section>
      )}

      {!query && !dish && (
        <>
          <div className="picks">
            <p>Popular at the stalls</p>
            <div className="chips">
              {POPULAR.map((id) => dishById(id)).filter(Boolean).map((d) => (
                <button key={d.id} type="button" className="pick" onClick={() => pick(d)}>{d.name}</button>
              ))}
            </div>
          </div>
          <p className="footnote">
            We check the usual recipe for hidden sauces, pastes, oils and broths, then tell you what to ask the seller.
          </p>
        </>
      )}

      {dish && checking.length === 0 && <p className="hint">Tick at least one person at the table.</p>}
      {dish && checking.length > 0 && (
        <div ref={resultRef} className="stack result-anchor" style={{ gap: '1rem' }}>
          <Result dish={dish} profiles={checking} group={groupMode} onPick={pick} />
          <button type="button" className="btn ghost wide" onClick={clear}>Check another dish</button>
        </div>
      )}
    </main>
  );
}
