"""Add popular dishes the app is missing, with checked allergen data, as a pull request.

    python -m autogrow.run                    # find, draft and check; writes reports/autogrow.{json,md}
    python -m autogrow.run --apply            # also appends the accepted dishes to src/data/dishes.json
    python -m autogrow.run --count 3          # how many new dishes to aim for (default 5)
    python -m autogrow.run --titles "Laksa,Apam balik"   # draft these Wikipedia articles instead

Steps for each run:
 1. FIND    Wikipedia's lists of Malaysian and Singaporean dishes, ranked by page views.
 2. PICK    AI keeps only real dishes and drinks people order here (code checks each pick is a candidate).
 3. DRAFT   AI writes a full entry from the dish's Wikipedia article, quoting it for every Red ingredient.
 4. RULES   Code keeps a Red ingredient only if its quote is really in the article, else makes it Amber.
 5. VERIFY  AutoVerify checks the new entry independently; proven gaps are added, a contradiction rejects it.
 6. GATES   The data validator and the app's 84 tests must pass, or the data file is restored.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
from datetime import datetime, timezone
from urllib.parse import quote

import httpx

from autofix.run import cell, run_checks
from autoverify import checker
from autoverify import run as verify_run
from autoverify import sources
from autoverify.run import CACHE, PAUSE, ROOT, load_env

from . import discover, rules

DATA = ROOT / "src" / "data" / "dishes.json"
PROMPT_VERSION = "1"
SHORTLIST = 150  # most-read candidates shown to the AI picker

PICK_PROMPT = """You help a food allergen app for Malaysia and Singapore decide which dishes to add next.
Below are Wikipedia articles linked from lists of Malaysian and Singaporean dishes, most read first.
Many are not dishes at all (places, ingredients, cuisines, holidays, lists).

The app already has these dishes:
{existing}

For EACH article, answer "add": true only if ALL of these hold:
- it is one specific dish, snack, dessert or drink (not an ingredient, sauce, cuisine, category, list or place);
- it is a local favourite: people in Malaysia or Singapore commonly order it by name at hawker stalls, mamak shops,
  kopitiams or local restaurants. Foreign dishes that are rarely sold there (for example ceviche or shepherd's pie)
  are false, even if a list mentions them;
- it is not the same dish as one the app already has (other spellings and names count as the same dish).

Reply with ONLY this JSON, one entry per article, using its number:
{{"articles": [{{"n": 1, "add": true, "why": "a few words"}}]}}

ARTICLES:
{articles}
"""

DRAFT_PROMPT = """You add dishes to the allergen database of a food app for people with food allergies and diets
in Malaysia and Singapore. Write the entry for the dish in the Wikipedia article below, as it is commonly served
in Malaysia and Singapore.

ARTICLE: {title}

Allergen and diet groups (tag: examples):
{groups}

Rules:
- "contains": ingredients from these groups that are part of the usual recipe nearly every time. Each needs a
  "quote": words copied exactly from the article, at most 20 words, that name the ingredient as part of the dish.
- "mayContain": hidden or frequent-but-not-always ingredients from these groups (for example belacan in sambal,
  ghee in Indian breads, soy sauce or oyster sauce in Chinese stir-fries, wheat in soy sauce, lard in hawker
  frying). Each needs a "note": one plain sentence for app users, under 120 characters. Give a "quote" if the
  article names it, else "".
- At most one entry per group; name the main ingredient for that group. Use only the tags listed above.
  Coconut and coconut milk are NOT dairy. Rice, rice flour, cornstarch and tapioca are NOT wheat.
- "name": the name people in Malaysia and Singapore use. "aliases": up to 4 other names or spellings people search.
- "cuisine": one of: {cuisines}.
- "description": one sentence under 120 characters naming the main ingredients.
- "health": "sugar", "sodium" and "cholesterol", each "low", "medium" or "high" for a typical serving.
- "customizations": 1 to 3 short requests a diner can make to avoid an allergen (for example "Ask for no peanuts.").
- If the article is not about one specific dish or drink, reply {{"skip": "<reason>"}}.

Reply with ONLY this JSON:
{{"name": "", "cuisine": "", "aliases": [], "description": "",
  "contains": [{{"tag": "", "item": "", "quote": ""}}],
  "mayContain": [{{"tag": "", "item": "", "note": "", "quote": ""}}],
  "health": {{"sugar": "", "sodium": "", "cholesterol": ""}}, "customizations": []}}

ARTICLE TEXT:
{text}
"""


def ask(kind: str, prompt: str, client: httpx.Client, api_key: str, stats: dict) -> dict:
    """One AI answer, cached by the exact prompt so a rerun costs nothing."""
    key = hashlib.sha256((PROMPT_VERSION + prompt).encode()).hexdigest()[:32]
    path = CACHE / "autogrow" / kind / f"{key}.json"
    if path.exists():
        stats["cached"] += 1
        return json.loads(path.read_text(encoding="utf-8"))
    answer = checker.ask_gemini(prompt, client, api_key)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(answer), encoding="utf-8")
    stats["ai_calls"] += 1
    time.sleep(PAUSE)
    return answer


def wiki_url(title: str) -> str:
    return "https://en.wikipedia.org/wiki/" + quote(title.replace(" ", "_"))


def pick(cands: list[dict], dishes: list[dict], client, api_key, stats) -> tuple[list[dict], list[dict]]:
    """(kept candidates in page-view order, AI decisions). Only titles from the shortlist can be kept."""
    shortlist = cands[:SHORTLIST]
    prompt = PICK_PROMPT.format(
        existing=", ".join(sorted(d["name"] for d in dishes)),
        articles="\n".join(f"- {c['title']}: {c['description'] or 'no description'}" for c in shortlist))
    answer = ask("pick", prompt, client, api_key, stats)
    decisions = []
    for a in answer.get("articles", []):
        n = a.get("n") if isinstance(a, dict) else None
        if isinstance(n, int) and 1 <= n <= len(shortlist):  # a number outside the shortlist is ignored
            decisions.append({"title": shortlist[n - 1]["title"], "add": a.get("add") is True,
                              "why": str(a.get("why", ""))[:120]})
    keep = {a["title"] for a in decisions if a["add"]}
    return [c for c in shortlist if c["title"] in keep], decisions


def draft_dish(title: str, dishes: list[dict], cuisines: set[str], client, api_key, stats) -> dict:
    """Draft, apply the rules to, and independently verify one dish. Never touches the data file."""
    url = wiki_url(title)
    rec = {"title": title, "url": url, "status": "rejected", "reasons": [], "log": {}, "entry": None,
           "draft_entry": None, "verify_status": "", "gaps_added": 0, "invented_quotes": 0}
    src = sources.fetch(url, CACHE / "sources", client)
    if not src.ok:
        rec["reasons"] = [f"article unreadable: {src.error}"]
        return rec
    groups = "\n".join(f"- {t}: {h}" for t, h in checker.TAG_HINTS.items())
    draft = ask("draft", DRAFT_PROMPT.format(title=title, groups=groups, cuisines=", ".join(sorted(cuisines)),
                                             text=src.text), client, api_key, stats)
    entry, problems, rec["log"] = rules.build_entry(draft, title, url, src.text, dishes, cuisines)
    if not entry:
        rec["reasons"] = problems
        return rec
    rec["draft_entry"] = entry
    result = verify_run.check_dish(entry, client, api_key, stats)
    rec["verify_status"], rec["invented_quotes"] = result["status"], result["invented_quotes"]
    final, problems, rec["gaps_added"] = rules.merge_verification(entry, result)
    if not final:
        rec["reasons"] = problems
        return rec
    rec["entry"], rec["status"] = final, "accepted"
    return rec


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Add popular missing dishes with checked allergen data.")
    ap.add_argument("--apply", action="store_true", help="append the accepted dishes and run the checks")
    ap.add_argument("--count", type=int, default=5, help="new dishes to aim for")
    ap.add_argument("--titles", help="comma-separated Wikipedia titles to draft instead of searching")
    args = ap.parse_args(argv)

    load_env()
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("GEMINI_API_KEY is not set.", file=sys.stderr)
        return 2

    original_text = DATA.read_text(encoding="utf-8")
    dishes = json.loads(original_text)
    cuisines = {d["cuisine"] for d in dishes}
    stats = {"ai_calls": 0, "cached": 0, "errors": 0}
    started = time.time()
    records, decisions, n_candidates = [], [], 0
    with httpx.Client(timeout=30) as client:
        if args.titles:
            queue = [{"title": t.strip(), "views": 0, "description": ""} for t in args.titles.split(",")]
        else:
            cands = discover.candidates(dishes, client)
            n_candidates = len(cands)
            queue, decisions = pick(cands, dishes, client, api_key, stats)
            print(f"{n_candidates} candidates, {len(queue)} picked as dishes to add")
        accepted: list[dict] = []
        for c in queue[: args.count * 3]:  # rejected drafts are replaced by the next most-read dish
            if len(accepted) >= args.count:
                break
            try:
                rec = draft_dish(c["title"], dishes + accepted, cuisines, client, api_key, stats)
            except checker.GeminiError as e:
                stats["errors"] += 1
                rec = {"title": c["title"], "url": wiki_url(c["title"]), "status": "error", "reasons": [str(e)]}
            rec["views"] = c["views"]
            records.append(rec)
            if rec["status"] == "accepted":
                accepted.append(rec["entry"])
            print(f"  {rec['status']:<9} {c['title']}" + (f": {rec['reasons'][0]}" if rec["reasons"] else ""))

    new_dishes, problems = rules.append_safely(dishes, accepted)
    checks = {}
    if args.apply and accepted and not problems:
        DATA.write_text(json.dumps(new_dishes, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        checks = run_checks()
        if not all(c["passed"] for c in checks.values()):
            DATA.write_text(original_text, encoding="utf-8")  # never leave a broken data file behind

    data = {"generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
            "seconds": round(time.time() - started), "stats": stats, "candidates": n_candidates,
            "picked": [d for d in decisions if d.get("add") is True], "records": records,
            "safety_problems": problems, "checks": checks}
    out = ROOT / "reports"
    (out / "autogrow.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    (out / "autogrow-pr.md").write_text(pr_body(data), encoding="utf-8")

    print(f"\n{len(accepted)} dishes accepted, {sum(r['status'] == 'rejected' for r in records)} rejected; "
          f"AI calls {stats['ai_calls']}, cached {stats['cached']}, {data['seconds']} s")
    for name, c in checks.items():
        print(f"{name}: {'passed' if c['passed'] else 'FAILED'}")
    ok = not problems and not stats["errors"] and all(c["passed"] for c in checks.values())
    return 0 if ok else 1


def _items(xs: list[dict]) -> str:
    return "; ".join(f"{x['item']} ({x['tag']})" for x in xs) or "none"


def pr_body(d: dict) -> str:
    acc = [r for r in d["records"] if r["status"] == "accepted"]
    lines = [
        "## AutoGrow: new dishes for TanyaDulu",
        "",
        f"AutoGrow ranked {d['candidates'] or 'the given'} Wikipedia articles from the lists of Malaysian and "
        f"Singaporean dishes by page views, kept the real dishes the app is missing, and drafted "
        f"**{len(acc)} new dishes** from their articles. Every Red (\"usually contains\") ingredient is backed by "
        "a quote found in the article; unproven ones were made Amber. AutoVerify then checked each new dish "
        "on its own. No existing dish was changed. Health levels and customization tips are AI estimates: "
        "check them, and delete any dish you disagree with from `src/data/dishes.json` before merging.",
        "",
    ]
    if d["checks"]:
        lines += ["| Check | Result |", "| --- | --- |",
                  *[f"| {k} | {'passed' if v['passed'] else 'FAILED'} |" for k, v in d["checks"].items()], ""]
    lines += ["### New dishes", "",
              "| Dish | Views (30 days) | Usually contains (Red) | May contain (Amber) | Health (sugar/sodium/chol.) | Checked by AutoVerify |",
              "| --- | --- | --- | --- | --- | --- |"]
    for r in acc:
        e, h = r["entry"], r["entry"]["health"]
        extra = f", {r['gaps_added']} group(s) added" if r["gaps_added"] else ""
        lines.append(f"| [{cell(e['name'])}]({r['url']}) | {r.get('views', 0):,} | {cell(_items(e['contains']))} | "
                     f"{cell(_items(e['mayContain']))} | {h['sugar']}/{h['sodium']}/{h['cholesterol']} | "
                     f"{r['verify_status']}{extra} |")
    rej = [r for r in d["records"] if r["status"] != "accepted"]
    if rej:
        lines += ["", "### Not added", ""]
        lines += [f"- {r['title']}: {'; '.join(r['reasons'])}" for r in rej]
    lines += ["", "Merge to publish the dishes; Vercel redeploys and AutoVerify checks them every week. Until then, "
              "each AutoGrow run replaces this pull request with its latest drafts, unless you have pushed your "
              "own edits to the branch."]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    sys.exit(main())
