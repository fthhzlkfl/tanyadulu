"""Test AutoGrow against dishes a person already curated.

    python -m autogrow.evaluate            # every curated dish that has a Wikipedia source
    python -m autogrow.evaluate --limit 20

AutoGrow drafts each dish blind, from its Wikipedia article only, as if the dish were new.
The draft's allergen and diet groups are then compared with the curated entry:
- warned:      a curated group the draft warns about at all (Red or Amber). Missing one is the
               dangerous error, because the app would then show the dish as safe.
- red as red:  a curated Red group the draft also marks Red.
- extra:       a group the draft warns about that the curated entry does not. These are either
               over-cautious warnings or gaps in the curated data; a person checks them.
Results are reported after the rules (draft) and after AutoVerify's second check (final).
Writes reports/autogrow-evaluation.json and reports/autogrow-evaluation.md.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time

import httpx

from autoverify import checker
from autoverify.checker import covered_tags
from autoverify.run import ROOT, load_env
from autoverify.sources import wiki_title

from .run import DATA, draft_dish


def tags(entry: dict, keys=("contains", "mayContain")) -> set[str]:
    return covered_tags([{"tag": x["tag"]} for k in keys for x in entry.get(k, [])])


def score(curated: dict, entry: dict | None) -> dict:
    cur_all, cur_red = tags(curated), tags(curated, ("contains",))
    got_all = tags(entry) if entry else set()
    got_red = tags(entry, ("contains",)) if entry else set()
    return {"curated": len(cur_all), "warned": len(cur_all & got_all), "missed": sorted(cur_all - got_all),
            "curated_red": len(cur_red), "red_warned": len(cur_red & got_all), "red_as_red": len(cur_red & got_red),
            "red_missed": sorted(cur_red - got_all), "extra": sorted(got_all - cur_all)}


def totals(rows: list[dict], stage: str) -> dict:
    s = [r[stage] for r in rows if r[stage]]
    add = lambda k: sum(x[k] for x in s)
    pct = lambda a, b: round(100 * a / b, 1) if b else 0.0
    return {"dishes": len(s), "curated_groups": add("curated"), "warned": add("warned"),
            "recall_pct": pct(add("warned"), add("curated")),
            "curated_red": add("curated_red"), "red_warned": add("red_warned"),
            "red_recall_pct": pct(add("red_warned"), add("curated_red")),
            "red_as_red_pct": pct(add("red_as_red"), add("curated_red")),
            "extra_groups": sum(len(x["extra"]) for x in s)}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Score AutoGrow's blind drafts against curated dishes.")
    ap.add_argument("--limit", type=int)
    args = ap.parse_args(argv)
    load_env()
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("GEMINI_API_KEY is not set.", file=sys.stderr)
        return 2

    dishes = json.loads(DATA.read_text(encoding="utf-8"))
    cuisines = {d["cuisine"] for d in dishes}
    tests = [(d, s["url"]) for d in dishes for s in d.get("sources", [])
             if wiki_title(s["url"])]
    seen, picked = set(), []
    for d, url in tests:  # one Wikipedia article per dish
        if d["id"] not in seen:
            seen.add(d["id"])
            picked.append((d, url))
    picked = picked[: args.limit] if args.limit else picked

    stats = {"ai_calls": 0, "cached": 0, "errors": 0}
    rows, started = [], time.time()
    with httpx.Client(timeout=30) as client:
        for i, (dish, url) in enumerate(picked, 1):
            title = wiki_title(url)
            try:
                rec = draft_dish(title, [], cuisines, client, api_key, stats)  # blind: no curated data shown
            except checker.GeminiError as e:
                stats["errors"] += 1
                print(f"[{i:2}/{len(picked)}] error {dish['name']}: {e}")
                continue
            row = {"id": dish["id"], "name": dish["name"], "article": title, "status": rec["status"],
                   "reasons": rec["reasons"], "verify_status": rec["verify_status"],
                   "gaps_added": rec["gaps_added"], "invented_quotes": rec["invented_quotes"], "log": rec["log"],
                   "draft": score(dish, rec["draft_entry"]) if rec["draft_entry"] else None,
                   "final": score(dish, rec["entry"]) if rec["entry"] else None}
            rows.append(row)
            f = row["final"] or row["draft"]
            print(f"[{i:2}/{len(picked)}] {rec['status']:<8} {dish['name']}"
                  + (f"  missed {f['missed']}" if f and f["missed"] else ""))

    data = {"seconds": round(time.time() - started), "stats": stats, "tested": len(picked),
            "accepted": sum(r["status"] == "accepted" for r in rows),
            "rejected": [{"name": r["name"], "reasons": r["reasons"]} for r in rows if r["status"] != "accepted"],
            "demoted": sum(r["log"].get("demoted", 0) for r in rows),
            "kept_red": sum(r["log"].get("contains_kept", 0) for r in rows),
            "invented_quotes": sum(r["invented_quotes"] for r in rows),
            "gaps_added": sum(r["gaps_added"] for r in rows),
            "draft": totals(rows, "draft"), "final": totals(rows, "final"), "rows": rows}
    out = ROOT / "reports"
    (out / "autogrow-evaluation.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    (out / "autogrow-evaluation.md").write_text(markdown(data), encoding="utf-8")
    print("\n" + markdown(data).split("### Per dish")[0])
    return 0


def markdown(d: dict) -> str:
    dr, fi = d["draft"], d["final"]
    lines = [
        "## AutoGrow evaluation: blind drafts vs curated dishes", "",
        f"{d['tested']} curated dishes were drafted from their Wikipedia article only. "
        f"{d['accepted']} passed every rule and check; {len(d['rejected'])} were rejected.", "",
        "| Measure | After the rules | After AutoVerify |", "| --- | --- | --- |",
        f"| Dishes scored | {dr['dishes']} | {fi['dishes']} |",
        f"| Curated groups warned about (Red or Amber) | {dr['warned']}/{dr['curated_groups']} ({dr['recall_pct']}%) | "
        f"{fi['warned']}/{fi['curated_groups']} ({fi['recall_pct']}%) |",
        f"| Curated Red groups warned about | {dr['red_warned']}/{dr['curated_red']} ({dr['red_recall_pct']}%) | "
        f"{fi['red_warned']}/{fi['curated_red']} ({fi['red_recall_pct']}%) |",
        f"| Curated Red groups also Red | {dr['red_as_red_pct']}% | {fi['red_as_red_pct']}% |",
        f"| Extra groups (not in the curated entry) | {dr['extra_groups']} | {fi['extra_groups']} |", "",
        f"Red claims kept with a proven quote: {d['kept_red']}; moved to Amber for lack of proof: {d['demoted']}; "
        f"groups added by AutoVerify: {d['gaps_added']}; invented quotes caught: {d['invented_quotes']}.", "",
        "### Per dish", "", "| Dish | Status | Missed (curated, not warned) | Extra |", "| --- | --- | --- | --- |",
    ]
    for r in d["rows"]:
        f = r["final"] or r["draft"]
        lines.append(f"| {r['name']} | {r['status']} | {', '.join(f['missed']) if f else '-'} | "
                     f"{', '.join(f['extra']) if f else '-'} |")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    sys.exit(main())
