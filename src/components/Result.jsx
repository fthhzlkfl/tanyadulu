import { useEffect, useRef, useState } from 'react';
import { getGroupVerdict, VERDICT_UI } from '../lib/verdict.js';
import { allDishes } from '../lib/search.js';
import { TAGS } from '../lib/taxonomy.js';
import VendorScreen from './VendorScreen.jsx';
import { IconAsk, IconInfo, VerdictMark } from './Icons.jsx';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** One plain sentence under the verdict, so the user knows what to do next. */
function subline(verdict) {
  const red = verdict.reasons.filter((r) => r.level === 'red').length;
  const amber = verdict.reasons.filter((r) => r.level === 'amber').length;
  if (red) return `${plural(red, 'clash', 'clashes')} with the usual recipe`;
  if (amber) return `${plural(amber, 'thing', 'things')} to ask about first`;
  return 'Nothing in the usual recipe clashes with your profile';
}

/** The one loud element. It takes focus when a result appears so screen readers announce it. */
function Signboard({ color, dish, sub }) {
  const ui = VERDICT_UI[color];
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [dish.id, dish.name, color]);
  return (
    <div className={`signboard ${color}`} role="status" tabIndex={-1} ref={ref}>
      <div className="signboard-verdict">
        <VerdictMark color={color} size={42} variant="plate" />
        <span>{ui.word}</span>
      </div>
      <div className="signboard-dish">{dish.name}</div>
      <p className="signboard-sub">{sub}</p>
      {dish.source === 'ai' && <span className="ai-tag">AI estimate · not verified</span>}
    </div>
  );
}

function Reasons({ verdict }) {
  const sorted = [...verdict.reasons].sort((a, b) => (a.level === 'red' ? -1 : 0) - (b.level === 'red' ? -1 : 0));
  return (
    <ul className="reasons">
      {sorted.map((r, i) => (
        <li key={i} className={r.level}>
          <span className="dot"><VerdictMark color={r.level} size={20} /></span>
          <span>{r.text}</span>
        </li>
      ))}
      {verdict.notes.map((n) => (
        <li key={n} className="note"><span className="dot"><IconInfo size={20} /></span><span>{n}</span></li>
      ))}
    </ul>
  );
}

/** Up to 3 other curated dishes with no known conflicts for everyone; same cuisine first. */
function alternatives(dish, profiles) {
  return allDishes
    .filter((d) => d.id !== dish.id && getGroupVerdict(d, profiles).color === 'green')
    .sort((a, b) => (b.cuisine === dish.cuisine) - (a.cuisine === dish.cuisine))
    .slice(0, 3);
}

/** The dish's usual and possible ingredients, with the allergen / diet group each belongs to. */
function Ingredients({ dish }) {
  const tag = (t) => TAGS[t]?.label ?? t;
  // Skip the group label when it only repeats the item ("chicken  chicken").
  const tagName = (x) => (tag(x.tag).toLowerCase() === x.item.trim().toLowerCase()
    ? null : <span className="tagname">{tag(x.tag)}</span>);
  const contains = dish.contains ?? [];
  const may = dish.mayContain ?? [];
  if (!contains.length && !may.length) {
    return <p className="muted">No allergens or diet-relevant ingredients were found in the usual recipe.</p>;
  }
  return (
    <div className="ingredients">
      {contains.length > 0 && (
        <>
          <h3>Usually in it</h3>
          <ul>{contains.map((x, i) => <li key={i}><span>{x.item}</span> {tagName(x)}</li>)}</ul>
        </>
      )}
      {may.length > 0 && (
        <>
          <h3>Sometimes hidden in it</h3>
          <ul>{may.map((x, i) => (
            <li key={i}><span>{x.item}</span> {tagName(x)}{x.note && <p className="muted">{x.note}</p>}</li>
          ))}</ul>
        </>
      )}
    </div>
  );
}

export default function Result({ dish, profiles, group, onPick }) {
  const [showVendor, setShowVendor] = useState(false);
  const g = getGroupVerdict(dish, profiles);
  const alts = g.color === 'green' ? [] : alternatives(dish, profiles);
  const tips = g.color === 'green' ? [] : dish.customizations ?? [];
  const single = g.people[0].verdict;
  const hasWhy = single.reasons.length + single.notes.length > 0;

  const groupSub = g.color === 'green'
    ? 'No known clashes for anyone at the table'
    : 'Not suitable for everyone';

  return (
    <section className="result label-panel" aria-label={`Result for ${dish.name}`}>
      <Signboard color={g.color} dish={dish} sub={group ? groupSub : subline(single)} />
      <div className="label-body">

      {g.asks.length > 0 && (
        <button type="button" className="btn primary big" onClick={() => setShowVendor(true)}>
          <IconAsk size={22} /> Ask the vendor
        </button>
      )}

      {group ? (
        <div className="why">
          <h2>Who can eat it</h2>
          <ul className="people">
            {g.people.map(({ profile, verdict }) => (
              <li key={profile.id} className={`person ${verdict.color}`}>
                <details open={verdict.color !== 'green'}>
                  <summary>
                    <span>{profile.avatar} {profile.name}</span>
                    <span className="person-verdict"><VerdictMark color={verdict.color} size={18} /> {VERDICT_UI[verdict.color].word}</span>
                  </summary>
                  {verdict.reasons.length + verdict.notes.length > 0
                    ? <Reasons verdict={verdict} />
                    : <p className="hint" style={{ padding: '0 0.9rem 0.75rem' }}>Nothing in the usual recipe clashes.</p>}
                </details>
              </li>
            ))}
          </ul>
        </div>
      ) : hasWhy && (
        <div className="why">
          <h2>Why</h2>
          <Reasons verdict={single} />
        </div>
      )}

      <div>
        {(tips.length > 0 || alts.length > 0) && (
          <details className="fold">
            <summary>Order it another way</summary>
            <div className="fold-body">
              {tips.length > 0 && <ul className="tips">{tips.map((c) => <li key={c}>{c}</li>)}</ul>}
              {alts.length > 0 && (
                <div className="stack" style={{ gap: '0.5rem' }}>
                  <p className="muted">Or try a dish with no known clashes{group ? ' for the table' : ''}:</p>
                  <div className="chips">
                    {alts.map((a) => (
                      <button key={a.id} type="button" className="chip" onClick={() => onPick(a)}><VerdictMark color="green" size={18} /> {a.name}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </details>
        )}
        <details className="fold" open={dish.source === 'ai'}>
          <summary>{dish.source === 'ai' ? "What's in it, according to AI" : "What's in it"}</summary>
          <div className="fold-body"><Ingredients dish={dish} /></div>
        </details>
        <details className="fold">
          <summary>About this dish</summary>
          <div className="fold-body">
            {dish.description && <p>{dish.description}</p>}
            <p className="muted">{dish.cuisine} cuisine. Recipes vary by stall.</p>
            {dish.sources?.length > 0 && (
              <ul className="sources">
                {dish.sources.map((s) => (
                  <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>
                ))}
              </ul>
            )}
          </div>
        </details>
      </div>

      </div>
      {showVendor && <VendorScreen asks={g.asks} dishName={dish.name} onClose={() => setShowVendor(false)} />}
    </section>
  );
}
