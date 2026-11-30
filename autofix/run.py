"""Draft fixes for the dishes AutoVerify flagged, check them, and prepare a pull request.

    python -m autofix.run            # draft and check only; writes reports/autofix-*.{json,md}
    python -m autofix.run --apply    # also writes src/data/dishes.json and runs the validator and tests

AI drafts an addition for each proven gap (a source names an allergen the data misses) and
writes advice for conflicts and unsupported claims. Every drafted edit must pass the safety
rules in rules.py; the edited file must then pass the data validator and the app's tests.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import httpx

from autoverify import checker
from autoverify.run import CACHE, PAUSE, ROOT, load_env

from . import rules

DATA = ROOT / "src" / "data" / "dishes.json"
PROMPT_VERSION = "1"

PROMPT = """You maintain the allergen data of a food app used by people with allergies in Malaysia and Singapore.
A source check found problems with this dish. Draft fixes for a human reviewer.

DISH: {name} ({cuisine}) - {description}
Usually contains: {contains}
May contain: {may}

FINDINGS:
{findings}

For each GAP, draft one addition:
  {{"finding": "g1", "action": "add", "tag": "<group>", "item": "<short plain ingredient name>",
    "list": "contains" or "mayContain", "note": "<one short sentence for app users>"}}
  Use "contains" only if the source shows the ingredient is part of the standard recipe nearly always;
  otherwise use "mayContain". The note explains, in plain words, why the dish may contain it
  (for example "Some cooks add fish sauce to the marinade."). Keep the note under 120 characters.
  If the gap is not really an ingredient of this dish as commonly served, reply
  {{"finding": "g1", "action": "skip", "reason": "..."}}.
For each CONFLICT or UNSUPPORTED finding, write advice for the reviewer:
  {{"finding": "c1", "advice": "<one or two sentences: what to check and the likely correct change>"}}
Never propose removing an ingredient; the reviewer decides that.

Reply with ONLY this JSON: {{"edits": [...], "advice": [...]}}
"""


def findings_for(result: dict) -> list[dict]:
    out = []
    for i, m in enumerate(result.get("missing", []), 1):
        out.append({"id": f"g{i}", "kind": "gap", "tag": m["tag"], "item": m["item"], "quote": m["quote"]})
    n = 0
    for c in result.get("claims", []):
        if c["verdict"] == "contradicted":
            n += 1
            out.append({"id": f"c{n}", "kind": "conflict", "tag": c["tag"], "item": c["item"], "quote": c["quote"]})
        elif c["kind"] == "contains" and c["verdict"] != "supported" and result.get("sources_ok"):
            n += 1
            out.append({"id": f"c{n}", "kind": "unsupported", "tag": c["tag"], "item": c["item"], "quote": ""})
    return out


def describe(f: dict) -> str:
    if f["kind"] == "gap":
        return f'{f["id"]}. GAP: the source names "{f["item"]}" (group {f["tag"]}), quote: "{f["quote"]}"'
    if f["kind"] == "conflict":
        return f'{f["id"]}. CONFLICT: the claim "{f["item"]}" is contradicted, quote: "{f["quote"]}"'
    return f'{f["id"]}. UNSUPPORTED: the claim "usually contains {f["item"]}" is not found in the sources'


def build_prompt(dish: dict, findings: list[dict]) -> str:
    fmt = lambda xs: "; ".join(f'{x["item"]} ({x["tag"]})' for x in xs) or "none"
    return PROMPT.format(name=dish["name"], cuisine=dish.get("cuisine", ""), description=dish.get("description", ""),
                         contains=fmt(dish["contains"]), may=fmt(dish["mayContain"]),
                         findings="\n".join(describe(f) for f in findings))


def draft(dish: dict, findings: list[dict], client: httpx.Client, api_key: str, stats: dict) -> dict:
    prompt = build_prompt(dish, findings)
    key = hashlib.sha256((PROMPT_VERSION + prompt).encode()).hexdigest()[:32]
    path = CACHE / "autofix" / f"{key}.json"
    if path.exists():
        stats["cached"] += 1
        return json.loads(path.read_text(encoding="utf-8"))
    answer = checker.ask_gemini(prompt, client, api_key)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(answer), encoding="utf-8")
    stats["ai_calls"] += 1
    time.sleep(PAUSE)
    return answer


def run_checks() -> dict:
    """The data validator and the app's tests, exactly as a developer runs them."""
    npm = "npm.cmd" if os.name == "nt" else "npm"
    out = {}
    for name, cmd in (("data check", [npm, "run", "check-data"]), ("app tests", [npm, "test"])):
        p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
        tail = [l for l in (p.stdout + p.stderr).splitlines() if l.strip()][-3:]
        out[name] = {"passed": p.returncode == 0, "tail": tail}
    return out


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Draft and check fixes for flagged dishes.")
    ap.add_argument("--apply", action="store_true", help="write the accepted edits and run the checks")
    args = ap.parse_args(argv)

    load_env()
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("GEMINI_API_KEY is not set.", file=sys.stderr)
        return 2

    original_text = DATA.read_text(encoding="utf-8")
    dishes = json.loads(original_text)
    by_id = {d["id"]: d for d in dishes}
    verification = json.loads((ROOT / "reports" / "verification.json").read_text(encoding="utf-8"))
    flagged = [r for r in verification["results"]
               if r["status"] in ("possible_gap", "conflict", "unsupported") and r["id"] in by_id]

    stats = {"ai_calls": 0, "cached": 0, "errors": 0}
    accepted, rejected, skipped, advice = [], [], [], []
    started = time.time()
    with httpx.Client(timeout=25) as client:
        for i, r in enumerate(flagged, 1):
            dish, findings = by_id[r["id"]], findings_for(r)
            try:
                answer = draft(dish, findings, client, api_key, stats)
            except checker.GeminiError as e:
                stats["errors"] += 1
                print(f"[{i:2}/{len(flagged)}] error {dish['name']}: {e}")
                continue
            gaps = [f for f in findings if f["kind"] == "gap"]
            for e in answer.get("edits", []) if isinstance(answer.get("edits"), list) else []:
                if not isinstance(e, dict):
                    continue
                f = next((x for x in findings if x["id"] == e.get("finding")), None)
                base = {"dish_id": dish["id"], "dish": dish["name"], **{k: e.get(k) for k in
                        ("action", "tag", "item", "list", "note", "reason")},
                        "quote": f["quote"] if f else "", "finding": e.get("finding")}
                if e.get("action") == "skip":
                    skipped.append(base)
                    continue
                reason = rules.check_edit(dish, e, gaps)
                (rejected if reason else accepted).append({**base, "rejected_because": reason} if reason else base)
            for a in answer.get("advice", []) if isinstance(answer.get("advice"), list) else []:
                f = next((x for x in findings if isinstance(a, dict) and x["id"] == a.get("finding")), None)
                if f and f["kind"] != "gap":
                    advice.append({"dish": dish["name"], "kind": f["kind"], "item": f["item"],
                                   "quote": f["quote"], "advice": str(a.get("advice", ""))[:400]})
            print(f"[{i:2}/{len(flagged)}] {dish['name']}")

    new_dishes = rules.apply_edits(dishes, accepted)
    problems = rules.safety_holds(dishes, new_dishes)
    checks = {}
    if args.apply and not problems and accepted:
        DATA.write_text(json.dumps(new_dishes, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        checks = run_checks()
        if not all(c["passed"] for c in checks.values()):
            DATA.write_text(original_text, encoding="utf-8")  # never leave a broken data file behind

    data = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "seconds": round(time.time() - started), "stats": stats, "flagged_dishes": len(flagged),
        "accepted": accepted, "rejected": rejected, "skipped": skipped, "advice": advice,
        "safety_problems": problems, "checks": checks,
    }
    out = ROOT / "reports"
    (out / "autofix.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    (out / "autofix-pr.md").write_text(pr_body(data), encoding="utf-8")

    print(f"\n{len(flagged)} flagged dishes: {len(accepted)} edits accepted, {len(rejected)} rejected by the "
          f"safety rules, {len(skipped)} skipped by the AI, {len(advice)} notes for the reviewer.")
    for name, c in checks.items():
        print(f"{name}: {'passed' if c['passed'] else 'FAILED'}")
    if problems:
        print("Safety check failed:", *problems, sep="\n  ")
    ok = not problems and all(c["passed"] for c in checks.values())
    return 0 if ok else 1


def cell(text) -> str:
    """Text safe to put inside a Markdown table cell."""
    return " ".join(str(text or "").split()).replace("|", "\\|")


def pr_body(d: dict) -> str:
    applied = [e for e in d["accepted"] if e.get("applied", True)]
    lines = [
        "## AutoFix: data fixes drafted from the latest AutoVerify run",
        "",
        f"{d['flagged_dishes']} flagged dishes were reviewed by AI. **{len(applied)} additions** to "
        f"{len({e['dish'] for e in applied})} dishes passed the safety rules and are in this pull request; "
        f"{len(d['rejected'])} drafted edits were rejected by the rules, {len(d['skipped'])} gaps were skipped by the AI "
        "as not real ingredients, and duplicate edits for a group already covered were dropped. "
        "AutoFix only adds warnings: no ingredient was removed or downgraded. Delete any line you disagree with "
        "from `src/data/dishes.json` before merging.",
        "",
    ]
    if d["checks"]:
        lines += ["| Check | Result |", "| --- | --- |",
                  *[f"| {k} | {'passed' if v['passed'] else 'FAILED'} |" for k, v in d["checks"].items()], ""]
    lines += ["### Additions to review", "",
              "| Dish | Adds | Group | List | Note shown in the app | Evidence from the source |",
              "| --- | --- | --- | --- | --- | --- |"]
    for e in applied:
        lst = "contains (Red)" if e["list"] == "contains" else "may contain (Amber)"
        lines.append(f"| {cell(e['dish'])} | {cell(e['item'])} | {e['tag']} | {lst} | {cell(e.get('note'))} | "
                     f"\"{cell(e['quote'])}\" |")
    if d["advice"]:
        lines += ["", "### Needs your decision (no change made)", "",
                  "| Dish | Finding | Claim | AI advice |", "| --- | --- | --- | --- |"]
        lines += [f"| {cell(a['dish'])} | {a['kind']} | {cell(a['item'])} | {cell(a['advice'])} |" for a in d["advice"]]
    if d["rejected"]:
        lines += ["", "### Rejected by the safety rules", ""]
        lines += [f"- {e['dish']}: {e.get('item')} ({e.get('tag')}): {e['rejected_because']}" for e in d["rejected"]]
    if d["skipped"]:
        lines += ["", "### Skipped by the AI", ""]
        lines += [f"- {e['dish']}: {e.get('reason') or 'not an ingredient'}" for e in d["skipped"]]
    lines += ["", "Merge to publish the changes; Vercel redeploys and AutoVerify re-checks the edited dishes. "
              "Until then, each AutoFix run replaces this pull request with its latest drafts, unless you have "
              "pushed your own edits to the branch."]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    sys.exit(main())
