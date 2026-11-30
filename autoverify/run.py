"""Run AutoVerify over the dish data.

    python -m autoverify.run                 # every dish
    python -m autoverify.run --only satay    # some dishes (comma-separated ids)
    python -m autoverify.run --limit 10      # the first 10 dishes

Writes reports/verification.json, reports/verification.md and public/verify.html.
AI answers are cached by the exact prompt, so a weekly run only calls the AI for
dishes whose claims or source pages changed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import httpx

from . import checker, report, sources

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".autoverify-cache"
PAUSE = float(os.environ.get("AUTOVERIFY_PAUSE", "4.5"))  # seconds between AI calls (free-tier limit)


def load_env() -> None:
    path = ROOT / ".env"
    if path.exists():
        for line in path.read_text(encoding="utf-8-sig").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def check_dish(dish: dict, client: httpx.Client, api_key: str, stats: dict) -> dict:
    fetched = [sources.fetch(s["url"], CACHE / "sources", client) for s in dish.get("sources", [])]
    ok = [s for s in fetched if s.ok]
    result = {
        "id": dish["id"], "name": dish["name"], "cuisine": dish.get("cuisine", ""),
        "verified": bool(dish.get("verified")),
        "sources": [{"url": s.url, "ok": s.ok, "error": s.error} for s in fetched],
        "sources_ok": bool(ok), "claims": [], "missing": [], "invented_quotes": 0,
    }
    claims = checker.build_claims(dish)
    if not ok:
        result["claims"] = [{**c, "verdict": "not_mentioned", "quote": ""} for c in claims]
        result["status"] = checker.status_of(result)
        return result

    text = "\n\n".join(f"[Source {i + 1}: {s.url}]\n{s.text}" for i, s in enumerate(ok))
    prompt = checker.build_prompt(dish, claims, text)
    key = hashlib.sha256((checker.PROMPT_VERSION + prompt).encode()).hexdigest()[:32]
    cached = CACHE / "answers" / f"{key}.json"
    if cached.exists():
        answer = json.loads(cached.read_text(encoding="utf-8"))
        stats["cached"] += 1
    else:
        answer = checker.ask_gemini(prompt, client, api_key)
        cached.parent.mkdir(parents=True, exist_ok=True)
        cached.write_text(json.dumps(answer), encoding="utf-8")
        stats["ai_calls"] += 1
        time.sleep(PAUSE)

    result.update(checker.grade(dish, claims, answer, text))
    result["status"] = checker.status_of(result)
    return result


def run(dishes: list[dict], api_key: str, log=print) -> dict:
    stats = {"ai_calls": 0, "cached": 0, "errors": 0}
    results, started = [], time.time()
    with httpx.Client(timeout=25) as client:
        for i, dish in enumerate(dishes, 1):
            try:
                r = check_dish(dish, client, api_key, stats)
            except checker.GeminiError as e:
                stats["errors"] += 1
                r = {"id": dish["id"], "name": dish["name"], "cuisine": dish.get("cuisine", ""),
                     "verified": bool(dish.get("verified")), "status": "error", "error": str(e),
                     "sources": [], "sources_ok": False, "claims": [], "missing": [], "invented_quotes": 0}
            results.append(r)
            log(f"[{i:3}/{len(dishes)}] {r['status']:<13} {dish['name']}")
    return {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "seconds": round(time.time() - started),
        "stats": stats,
        "results": results,
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Check TanyaDulu dish data against its sources.")
    ap.add_argument("--data", default=str(ROOT / "src" / "data" / "dishes.json"))
    ap.add_argument("--only", help="comma-separated dish ids")
    ap.add_argument("--limit", type=int)
    ap.add_argument("--out", default=str(ROOT))
    args = ap.parse_args(argv)

    load_env()
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("GEMINI_API_KEY is not set (add it to .env or the environment).", file=sys.stderr)
        return 2

    dishes = json.loads(Path(args.data).read_text(encoding="utf-8"))
    if args.only:
        wanted = set(args.only.split(","))
        dishes = [d for d in dishes if d["id"] in wanted]
    if args.limit:
        dishes = dishes[: args.limit]

    data = run(dishes, api_key)
    report.write_all(data, Path(args.out))
    counts = report.count_statuses(data["results"])
    print("\n" + ", ".join(f"{k}: {v}" for k, v in counts.items() if v))
    print(f"AI calls {data['stats']['ai_calls']}, cached {data['stats']['cached']}, "
          f"errors {data['stats']['errors']}, {data['seconds']} s")
    return 1 if data["stats"]["errors"] else 0


if __name__ == "__main__":
    sys.exit(main())
