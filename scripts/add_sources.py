"""Add search-grounded source links to curated dishes that have none yet.

Usage (from the project root, with GEMINI_API_KEY set):
    python scripts/add_sources.py            # dishes without sources
    python scripts/add_sources.py satay      # one dish by id

For each dish, Gemini (with Google Search) checks our listed ingredients and
reports which claims it could / could not support. Sources are saved to
dishes.json with "verified": false. YOU then open the links, check every
red/amber claim, fix the data if needed, and set "verified": true.
"""
import json
import os
import sys
import time
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent))
from envfile import load_env  # noqa: E402

load_env()

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "dishes.json"
URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

PROMPT = """Use Google Search to check typical Malaysian/Singaporean recipes for "{name}" ({description}).
For each claim below, say SUPPORTED, NOT SUPPORTED, or UNCLEAR, with a few words why.
Always in the recipe: {contains}
Sometimes / hidden: {may}
Reply as a short plain-text list."""


def resolve(client: httpx.Client, url: str) -> str:
    """Grounding links are temporary redirects; store the real page URL instead."""
    try:
        return str(client.get(url, follow_redirects=True, timeout=10).url)
    except httpx.HTTPError:
        return url


def main():
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        sys.exit("No GEMINI_API_KEY found. Create a .env file in the project folder (see .env.example).")
    model = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite")
    only = sys.argv[1] if len(sys.argv) > 1 else None
    dishes = json.loads(DATA.read_text(encoding="utf-8"))

    with httpx.Client() as client:
        for d in dishes:
            if only and d["id"] != only:
                continue
            if not only and d.get("sources"):
                continue
            text = PROMPT.format(
                name=d["name"], description=d["description"],
                contains="; ".join(x["item"] for x in d["contains"]) or "(none)",
                may="; ".join(x["item"] for x in d["mayContain"]) or "(none)",
            )
            body = {"contents": [{"parts": [{"text": text}]}], "tools": [{"google_search": {}}]}
            r = client.post(URL.format(model=model), json=body,
                            headers={"x-goog-api-key": key}, timeout=60)
            if r.status_code != 200:
                print(f"!! {d['id']}: HTTP {r.status_code} {r.text[:200]}")
                if r.status_code == 429:
                    print("   Quota error. Google Search grounding is NOT included in the Gemini free tier,")
                    print("   so this script needs a key with grounding quota (paid tier). Add sources by hand instead.")
                    break
                continue
            cand = r.json()["candidates"][0]
            report = "".join(p.get("text", "") for p in cand["content"]["parts"])
            chunks = (cand.get("groundingMetadata") or {}).get("groundingChunks") or []
            sources = []
            for c in chunks[:4]:
                web = c.get("web") or {}
                if web.get("uri"):
                    sources.append({"title": web.get("title") or "Source", "url": resolve(client, web["uri"])})
            d["sources"] = sources
            d["verified"] = False
            print(f"\n=== {d['name']} ({len(sources)} sources)\n{report.strip()}")
            for s in sources:
                print(f"   - {s['title']}: {s['url']}")
            DATA.write_text(json.dumps(dishes, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            time.sleep(4)  # stay under free-tier per-minute limits

    print("\nDone. Now open the links, check every red/amber claim, and set \"verified\": true.")


if __name__ == "__main__":
    main()
