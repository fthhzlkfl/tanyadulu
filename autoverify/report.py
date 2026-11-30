"""Write AutoVerify results: a JSON file, a Markdown summary (also the GitHub issue body)
and a self-contained dashboard page served by the app at /verify.html."""
from __future__ import annotations

import html
import json
from collections import Counter
from pathlib import Path

from .checker import STATUS_LABELS, STATUS_ORDER

ORDER = STATUS_ORDER + ["error"]
SHORT = {"conflict": "Conflict", "possible_gap": "Possible gap", "unsupported": "Unsupported",
         "no_source": "No source", "supported": "Supported", "error": "Error"}
VERDICT = {"supported": "Supported", "contradicted": "Contradicted", "not_mentioned": "Not mentioned"}


def count_statuses(results: list[dict]) -> dict:
    c = Counter(r["status"] for r in results)
    return {s: c.get(s, 0) for s in ORDER}


def claim_stats(results: list[dict]) -> dict:
    claims = [c for r in results for c in r.get("claims", []) if r.get("sources_ok")]
    contains = [c for c in claims if c["kind"] == "contains"]
    return {
        "claims": len(claims),
        "supported": sum(c["verdict"] == "supported" for c in claims),
        "contains": len(contains),
        "contains_supported": sum(c["verdict"] == "supported" for c in contains),
        "contradicted": sum(c["verdict"] == "contradicted" for c in claims),
        "missing": sum(len(r.get("missing", [])) for r in results),
        "invented_quotes": sum(r.get("invented_quotes", 0) for r in results),
        "sources": sum(len(r.get("sources", [])) for r in results),
        "sources_down": sum(not s["ok"] for r in results for s in r.get("sources", [])),
    }


def sort_key(r: dict):
    return (ORDER.index(r["status"]) if r["status"] in ORDER else 99, r["name"])


def write_all(data: dict, out: Path) -> None:
    (out / "reports").mkdir(parents=True, exist_ok=True)
    (out / "public").mkdir(parents=True, exist_ok=True)
    (out / "reports" / "verification.json").write_text(json.dumps(data, indent=1, ensure_ascii=False),
                                                       encoding="utf-8")
    (out / "reports" / "verification.md").write_text(markdown(data), encoding="utf-8")
    (out / "public" / "verify.html").write_text(dashboard(data), encoding="utf-8")


def markdown(data: dict) -> str:
    results = sorted(data["results"], key=sort_key)
    counts, st = count_statuses(results), claim_stats(results)
    lines = [
        f"## AutoVerify report, {data['generated_at']}",
        "",
        f"{len(results)} dishes checked. {st['contains_supported']} of {st['contains']} \"usually contains\" claims "
        f"are supported by a quote from the source. Dashboard: https://tanyadulu-sable.vercel.app/verify.html",
        "",
        "| Status | Dishes |", "| --- | --- |",
        *[f"| {SHORT[s]} | {n} |" for s, n in counts.items() if n],
        "",
        "### Review checklist",
        "Tick a dish after checking its flags and fixing `src/data/dishes.json` (or setting `\"verified\": true`).",
        "",
    ]
    for r in results:
        if r["status"] == "supported":
            continue
        notes = []
        for c in r.get("claims", []):
            if c["verdict"] == "contradicted":
                notes.append(f"contradicted: {c['item']} (\"{c['quote']}\")")
            elif c["kind"] == "contains" and c["verdict"] != "supported" and r.get("sources_ok"):
                notes.append(f"not in sources: {c['item']}")
        notes += [f"source names {m['tag']}: {m['item']} (\"{m['quote']}\")" for m in r.get("missing", [])]
        notes += [f"unreachable: {s['url']} ({s['error']})" for s in r.get("sources", []) if not s["ok"]]
        if r.get("error"):
            notes.append(f"error: {r['error']}")
        lines.append(f"- [ ] **{r['name']}** ({SHORT.get(r['status'], r['status'])}): " + "; ".join(notes[:6]))
    supported = [r["name"] for r in results if r["status"] == "supported"]
    lines += ["", f"### Supported, ready to sign off ({len(supported)})", ", ".join(supported) or "None", ""]
    return "\n".join(lines)


def _e(s) -> str:
    return html.escape(str(s), quote=True)


def dashboard(data: dict) -> str:
    results = sorted(data["results"], key=sort_key)
    counts, st = count_statuses(results), claim_stats(results)
    pct = round(100 * st["contains_supported"] / st["contains"]) if st["contains"] else 0

    tiles = "".join(
        f'<button class="tile s-{s}" data-filter="{s}" aria-pressed="false"><b>{n}</b><span>{SHORT[s]}</span></button>'
        for s, n in counts.items() if n or s != "error")

    def claim_row(c: dict) -> str:
        quote = f"<q>{_e(c['quote'])}</q>" if c["quote"] else ""
        return (f'<tr><td>{_e(c["kind"])}</td><td>{_e(c["item"])}<small>{_e(c["tag"])}</small></td>'
                f'<td><span class="pill v-{c["verdict"]}">{VERDICT[c["verdict"]]}</span>{quote}</td></tr>')

    def source_item(s: dict) -> str:
        label = _e(s["url"].split("//")[-1][:60])
        down = "" if s["ok"] else f" <em>unreachable ({_e(s['error'])})</em>"
        return (f'<li class="{"ok" if s["ok"] else "down"}">'
                f'<a href="{_e(s["url"])}" rel="noopener" target="_blank">{label}</a>{down}</li>')

    cards = []
    for r in results:
        rows = "".join(claim_row(c) for c in r.get("claims", []))
        missing = "".join(f'<li><b>{_e(m["tag"])}</b>: {_e(m["item"])} <q>{_e(m["quote"])}</q></li>'
                          for m in r.get("missing", []))
        srcs = "".join(source_item(s) for s in r.get("sources", []))
        sup = sum(c["verdict"] == "supported" for c in r.get("claims", []))
        cards.append(f"""
<details class="dish" data-status="{r['status']}">
  <summary><span class="badge s-{r['status']}">{SHORT.get(r['status'], r['status'])}</span>
    <span class="dname">{_e(r['name'])}</span><span class="meta">{_e(r['cuisine'])} · {sup}/{len(r.get('claims', []))} claims supported</span></summary>
  <div class="body">
    {f'<p class="err">{_e(r["error"])}</p>' if r.get("error") else ""}
    {f'<h4>Allergens the source names but the data misses</h4><ul class="missing">{missing}</ul>' if missing else ""}
    {f'<table><thead><tr><th>Claim</th><th>Ingredient</th><th>Source says</th></tr></thead><tbody>{rows}</tbody></table>' if rows else ""}
    <h4>Sources</h4><ul class="srcs">{srcs or "<li>None</li>"}</ul>
  </div>
</details>""")

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>TanyaDulu data check</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,700..900&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700&display=swap" rel="stylesheet">
<style>
:root {{ --paper:#f4ede4; --paper-2:#e9dfd2; --ink:#3b2f26; --ink-2:#6b5a4b; --rule-soft:#d6c8b6;
  --ok:#00703c; --warn:#9a4a00; --stop:#b3261e; --link:#1f4e9a;
  --display:'Archivo','Arial Narrow',sans-serif; --body:'Atkinson Hyperlegible',Verdana,sans-serif; }}
* {{ box-sizing:border-box; }}
body {{ margin:0; background:var(--paper); color:var(--ink); font:16px/1.5 var(--body); }}
main {{ max-width:960px; margin:0 auto; padding:24px 16px 64px; }}
h1 {{ font-family:var(--display); font-stretch:75%; font-weight:900; font-size:2.2rem; line-height:1.05; margin:0 0 4px; text-transform:uppercase; }}
.lead {{ color:var(--ink-2); margin:0 0 20px; }}
.rule {{ border:0; border-top:6px solid var(--ink); margin:0 0 20px; }}
.tiles {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:8px; margin-bottom:12px; }}
.tile {{ font:inherit; color:inherit; text-align:left; background:var(--paper); border:2px solid var(--ink); border-radius:4px; padding:10px 12px; cursor:pointer; }}
.tile b {{ display:block; font-family:var(--display); font-size:2rem; line-height:1; }}
.tile span {{ font-size:.9rem; }}
.tile[aria-pressed=true] {{ background:var(--ink); color:var(--paper); }}
.tile.s-conflict b {{ color:var(--stop); }} .tile.s-possible_gap b, .tile.s-unsupported b {{ color:var(--warn); }}
.tile.s-supported b {{ color:var(--ok); }}
.tile[aria-pressed=true] b {{ color:var(--paper); }}
.facts {{ display:flex; flex-wrap:wrap; gap:6px 20px; color:var(--ink-2); font-size:.95rem; margin:0 0 20px; padding:0; list-style:none; }}
.facts b {{ color:var(--ink); }}
.dish {{ border-top:1px solid var(--rule-soft); }}
.dish summary {{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 12px; padding:12px 0; cursor:pointer; list-style:none; }}
.dish summary::-webkit-details-marker {{ display:none; }}
.dname {{ font-weight:700; }}
.meta {{ color:var(--ink-2); font-size:.9rem; margin-left:auto; }}
.badge {{ font-size:.8rem; font-weight:700; padding:2px 8px; border-radius:4px; color:#fff; background:var(--ink-2); white-space:nowrap; }}
.badge.s-conflict {{ background:var(--stop); }} .badge.s-possible_gap, .badge.s-unsupported {{ background:var(--warn); }}
.badge.s-supported {{ background:var(--ok); }}
.body {{ padding:0 0 16px; }}
h4 {{ font-family:var(--display); font-stretch:80%; font-size:1rem; margin:12px 0 6px; }}
table {{ width:100%; border-collapse:collapse; font-size:.92rem; }}
th, td {{ text-align:left; vertical-align:top; padding:6px 8px 6px 0; border-bottom:1px solid var(--rule-soft); }}
td small {{ display:block; color:var(--ink-2); }}
q {{ display:block; color:var(--ink-2); font-style:italic; margin-top:2px; }}
.pill {{ font-weight:700; font-size:.85rem; }}
.pill.v-supported {{ color:var(--ok); }} .pill.v-contradicted {{ color:var(--stop); }} .pill.v-not_mentioned {{ color:var(--ink-2); }}
ul {{ margin:0; padding-left:18px; }}
.missing li {{ color:var(--warn); }} .missing q {{ color:var(--ink-2); }}
.srcs .down {{ color:var(--stop); }}
a {{ color:var(--link); }}
.err {{ color:var(--stop); }}
footer {{ margin-top:32px; color:var(--ink-2); font-size:.9rem; }}
@media (max-width:600px) {{ .meta {{ margin-left:0; width:100%; }} th:first-child, td:first-child {{ display:none; }} }}
</style>
</head>
<body>
<main>
  <h1>TanyaDulu data check</h1>
  <p class="lead">AutoVerify checked every dish against its sources on {_e(data['generated_at'])}. AI answers count only when their quote is found in the source.</p>
  <hr class="rule">
  <div class="tiles" role="group" aria-label="Filter by status">{tiles}</div>
  <ul class="facts">
    <li><b>{len(results)}</b> dishes</li>
    <li><b>{pct}%</b> of "usually contains" claims supported ({st['contains_supported']}/{st['contains']})</li>
    <li><b>{st['contradicted']}</b> contradicted</li>
    <li><b>{st['missing']}</b> possible missing allergens</li>
    <li><b>{st['sources_down']}</b> of {st['sources']} sources unreachable</li>
    <li><b>{st['invented_quotes']}</b> AI quotes rejected</li>
  </ul>
  <section aria-label="Dishes">{''.join(cards)}</section>
  <footer>Status, most serious first: {' · '.join(f"<b>{SHORT[s]}</b>: {_e(STATUS_LABELS[s].split(': ', 1)[1])}" for s in STATUS_ORDER)}.
  A person makes every change to the data. <a href="/">Back to TanyaDulu</a></footer>
</main>
<script>
const tiles = document.querySelectorAll('.tile');
tiles.forEach(t => t.addEventListener('click', () => {{
  const on = t.getAttribute('aria-pressed') !== 'true';
  tiles.forEach(x => x.setAttribute('aria-pressed', 'false'));
  if (on) t.setAttribute('aria-pressed', 'true');
  document.querySelectorAll('.dish').forEach(d => {{ d.hidden = on && d.dataset.status !== t.dataset.filter; }});
}}));
</script>
</body>
</html>
"""
