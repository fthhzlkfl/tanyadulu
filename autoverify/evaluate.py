"""Measure how well AutoVerify catches errors, using errors planted on purpose.

For a sample of dishes whose sources were reachable in the last full run, each dish is
copied and changed in two ways at once:

  1. a FALSE claim is added: an ingredient that the source text never mentions
     (AutoVerify should NOT mark it supported), and
  2. a TRUE claim is removed: a "usually contains" ingredient the last run found in the
     source (AutoVerify should report its allergen group as missing).

    python -m autoverify.evaluate --sample 25
"""
from __future__ import annotations

import argparse
import copy
import json
import os
import random
import re
import sys
from pathlib import Path

import httpx

from . import checker, run as runner

# Plausible but false ingredients, with words that must NOT appear in the source for the
# planted claim to be truly false.
FALSE_POOL = [
    ("sesame", "toasted sesame seeds", ["sesame", "tahini"]),
    ("dairy", "grated cheese", ["cheese", "milk", "butter", "cream", "ghee", "dairy", "yogurt", "yoghurt"]),
    ("tree_nut", "cashew nuts", ["cashew", "almond", "walnut", "candlenut", "nut"]),
    ("mollusc", "oyster sauce", ["oyster", "squid", "clam", "cockle", "mussel", "scallop"]),
    ("alcohol", "rice wine", ["wine", "beer", "mirin", "sake", "alcohol", "liquor", "brandy", "rum"]),
    ("egg", "beaten egg", ["egg"]),
    ("peanut", "crushed peanuts", ["peanut", "groundnut", "kacang"]),
]


def plant_false_claim(dish: dict, source_text: str, rng: random.Random):
    claimed = {x["tag"] for x in dish["contains"] + dish["mayContain"]}
    low = source_text.lower()
    options = [(t, item) for t, item, words in FALSE_POOL
               if t not in claimed and not any(re.search(rf"\b{w}", low) for w in words)]
    return rng.choice(options) if options else None


def pick_true_claim(dish: dict, baseline: dict):
    """A 'contains' claim the baseline run found in the source, whose group no other claim shares."""
    verdicts = {c["item"]: c["verdict"] for c in baseline.get("claims", [])}
    tags = [x["tag"] for x in dish["contains"] + dish["mayContain"]]
    options = [x for x in dish["contains"] if verdicts.get(x["item"]) == "supported" and tags.count(x["tag"]) == 1]
    return options[0] if options else None


def mutate(dish: dict, false_claim, true_claim) -> dict:
    d = copy.deepcopy(dish)
    if false_claim:
        d["contains"].append({"tag": false_claim[0], "item": false_claim[1]})
    if true_claim:
        d["contains"] = [x for x in d["contains"] if x is not true_claim and x["item"] != true_claim["item"]]
    return d


def _split(label: str) -> tuple[str, str]:
    """'crushed peanuts (peanut)' -> ('crushed peanuts', 'peanut')"""
    item, tag = label.rsplit(" (", 1)
    return item, tag.rstrip(")")


def replay_cases(earlier: dict, dishes: dict) -> list:
    """The same dishes, planted claims and removed claims as an earlier evaluation, for a fair comparison."""
    by_name = {d["name"]: d for d in dishes.values()}
    cases = []
    for t in earlier["details"]:
        dish = by_name[t["dish"]]
        f_item, f_tag = _split(t["planted"])
        r_item, _ = _split(t["removed"])
        removed = next(x for x in dish["contains"] if x["item"] == r_item)
        cases.append((dish, (f_tag, f_item), removed))
    return cases


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sample", type=int, default=25)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--replay", help="re-run the same planted errors as an earlier evaluation.json")
    args = ap.parse_args(argv)

    runner.load_env()
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("GEMINI_API_KEY is not set.", file=sys.stderr)
        return 2
    root = runner.ROOT
    dishes = {d["id"]: d for d in json.loads((root / "src/data/dishes.json").read_text(encoding="utf-8"))}
    baseline = json.loads((root / "reports/verification.json").read_text(encoding="utf-8"))
    rng = random.Random(args.seed)
    trials, false_caught, false_total, removed_caught, removed_total = [], 0, 0, 0, 0
    with httpx.Client(timeout=25) as client:
        if args.replay:
            cases = replay_cases(json.loads(Path(args.replay).read_text(encoding="utf-8")), dishes)
        else:
            cases = []
            candidates = [r for r in baseline["results"] if r.get("sources_ok") and r["id"] in dishes]
            rng.shuffle(candidates)
            for base in candidates:
                if len(cases) >= args.sample:
                    break
                dish = dishes[base["id"]]
                texts = [runner.sources.fetch(s["url"], runner.CACHE / "sources", client) for s in dish["sources"]]
                text = " ".join(s.text for s in texts if s.ok)
                fc, tc = plant_false_claim(dish, text, rng), pick_true_claim(dish, base)
                if fc and tc:
                    cases.append((dish, fc, tc))

        for dish, fc, tc in cases:
            stats = {"ai_calls": 0, "cached": 0, "errors": 0}
            result = runner.check_dish(mutate(dish, fc, tc), client, api_key, stats)
            planted = next(c for c in result["claims"] if c["item"] == fc[1])
            caught_false = planted["verdict"] != "supported"
            caught_removed = any(m["tag"] == tc["tag"] for m in result["missing"])
            false_total += 1
            removed_total += 1
            false_caught += caught_false
            removed_caught += caught_removed
            trials.append({"dish": dish["name"], "planted": f"{fc[1]} ({fc[0]})", "planted_verdict": planted["verdict"],
                           "removed": f"{tc['item']} ({tc['tag']})", "removed_found": caught_removed,
                           "invented_quotes": result["invented_quotes"]})
            print(f"{dish['name']:<28} false claim {'caught' if caught_false else 'MISSED':<7} "
                  f"removed allergen {'caught' if caught_removed else 'MISSED'}")

    summary = {
        "trials": len(trials),
        "false_claims_caught": false_caught, "false_claims": false_total,
        "removed_caught": removed_caught, "removed": removed_total,
        "invented_quotes": sum(t["invented_quotes"] for t in trials),
        "details": trials,
    }
    out = root / "reports"
    (out / "evaluation.json").write_text(json.dumps(summary, indent=1, ensure_ascii=False), encoding="utf-8")
    lines = [f"## AutoVerify evaluation ({len(trials)} dishes, seed {args.seed})", "",
             f"- Planted false claims caught: {false_caught}/{false_total}",
             f"- Removed allergens found: {removed_caught}/{removed_total}",
             f"- AI quotes rejected by the quote check: {summary['invented_quotes']}", "",
             "| Dish | Planted false claim | AutoVerify said | Removed true claim | Found as missing |",
             "| --- | --- | --- | --- | --- |"]
    lines += [f"| {t['dish']} | {t['planted']} | {t['planted_verdict']} | {t['removed']} | "
              f"{'yes' if t['removed_found'] else 'no'} |" for t in trials]
    (out / "evaluation.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\nFalse claims caught {false_caught}/{false_total}; removed allergens found {removed_caught}/{removed_total}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
