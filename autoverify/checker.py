"""Check one dish's ingredient claims against the text of its sources.

The AI must back every "supported" or "contradicted" answer with a quote copied from
the source. The quote is then searched for in the source text by plain code: a quote
that is not really there is treated as "not mentioned". This stops the model from
inventing evidence, and the number of such quotes is reported as a quality measure.
"""
from __future__ import annotations

import json
import os
import re
import time

import httpx

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
PROMPT_VERSION = "4"  # bump when the prompt changes, so cached answers are not reused

TAG_HINTS = {
    "peanut": "peanuts, groundnuts, kacang tanah, peanut sauce",
    "tree_nut": "cashew, almond, walnut, candlenut (buah keras)",
    "shellfish": "prawns, shrimp, crab, lobster, belacan, dried shrimp, shrimp paste",
    "mollusc": "squid, cockles, clams, oysters, oyster sauce",
    "fish": "fish, anchovies (ikan bilis), fish sauce, fish cake",
    "egg": "eggs",
    "dairy": "milk, butter, ghee, cream, cheese, yogurt, condensed milk",
    "wheat": "wheat flour, wheat noodles, bread, soy sauce (contains wheat)",
    "soy": "soy sauce, tofu, soybean, taucu, miso",
    "sesame": "sesame seeds, sesame oil, tahini",
    "pork": "pork, bacon, ham, char siu, Chinese sausage",
    "lard": "lard, pork fat",
    "alcohol": "wine, rice wine, beer, mirin, liquor",
    "beef": "beef",
    "chicken": "chicken",
    "mutton": "mutton, lamb, goat",
    "meat": "any meat",
}

PROMPT = """You check a food allergen database against source pages.

DISH: {name}
{description}

CLAIMS to check (each says the dish usually contains, or may contain, an ingredient):
{claims}

For EACH claim decide what the SOURCE TEXT below says:
- "supported": the source names this ingredient (or a clearly equivalent form of it) as part of the dish.
- "contradicted": the source clearly says the dish does NOT contain it, or names a replacement instead.
- "not_mentioned": the source does not say either way.
For "supported" and "contradicted", "quote" MUST be words copied exactly from the source text, at most 20 words.
For "not_mentioned", "quote" is "".

Then go through this CHECKLIST of allergen and diet groups that no claim covers yet. For EACH group, decide
whether the source names an ingredient from that group as part of the usual recipe of THIS dish:
{groups}
Answer every group, one entry each: "in_dish" true or false. When true, give "item" and an exact "quote" from the source.
Count it only if the source presents it as part of the usual recipe of this dish as commonly served. Do NOT count:
regional or foreign variants, other dishes the page mentions, toppings or fillings described as one of many options,
historical versions, optional garnishes, or food served on the side (for example bread or rice eaten with a curry).
Coconut and coconut milk are NOT dairy. Rice, rice flour, cornstarch and tapioca are NOT wheat.

Reply with ONLY this JSON:
{{"claims": [{{"id": 1, "verdict": "supported|contradicted|not_mentioned", "quote": "..."}}],
  "groups": [{{"tag": "...", "in_dish": false, "item": "", "quote": ""}}]}}

SOURCE TEXT:
{sources}
"""


def build_claims(dish: dict) -> list[dict]:
    claims = []
    for kind, key in (("contains", "contains"), ("may contain", "mayContain")):
        for x in dish.get(key, []):
            claims.append({"id": len(claims) + 1, "kind": kind, "tag": x["tag"], "item": x["item"]})
    return claims


# "meat" is the generic group for dishes whose meat varies; a named meat already covers it.
NAMED_MEATS = {"pork", "beef", "chicken", "mutton"}


def covered_tags(claims: list[dict]) -> set[str]:
    tags = {c["tag"] for c in claims}
    return tags | {"meat"} if tags & NAMED_MEATS else tags


def build_prompt(dish: dict, claims: list[dict], sources_text: str) -> str:
    lines = "\n".join(f"{c['id']}. {c['kind']}: {c['item']} (group: {c['tag']})" for c in claims)
    claimed = covered_tags(claims)
    groups = "\n".join(f"- {t}: {hint}" for t, hint in TAG_HINTS.items() if t not in claimed)
    return PROMPT.format(name=dish["name"], description=dish.get("description", ""),
                         claims=lines, groups=groups, sources=sources_text)


def normalize(text: str) -> str:
    text = text.lower().replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return f" {text.strip()} "


def quote_found(quote: str, source_norm: str) -> bool:
    """True when the quote really appears in the (normalized) source text."""
    q = normalize(quote)
    return len(q.strip()) >= 3 and q in source_norm


class GeminiError(RuntimeError):
    pass


def ask_gemini(prompt: str, client: httpx.Client, api_key: str, retries: int = 4) -> dict:
    """One JSON answer from Gemini, trying a backup model and waiting out rate limits."""
    models = [os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite"),
              os.environ.get("GEMINI_FALLBACK_MODEL", "gemini-3.1-flash-lite")]
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    last = "no answer"
    for attempt in range(retries):
        for model in models:
            try:
                r = client.post(GEMINI_URL.format(model=model), json=body,
                                headers={"x-goog-api-key": api_key}, timeout=60)
            except httpx.HTTPError as e:
                last = type(e).__name__
                continue
            if r.status_code == 200:
                try:
                    parts = r.json()["candidates"][0]["content"]["parts"]
                    text = "".join(p.get("text", "") for p in parts)
                    return json.loads(re.search(r"\{.*\}", text, re.DOTALL).group(0))
                except (KeyError, IndexError, AttributeError, json.JSONDecodeError):
                    last = "unreadable answer"
                    continue
            last = f"HTTP {r.status_code}"
        time.sleep(15 * (attempt + 1))  # free-tier rate limit: back off and try again
    raise GeminiError(last)


def grade(dish: dict, claims: list[dict], answer: dict, source_text: str) -> dict:
    """Combine the AI answer with the quote check into one result for the dish."""
    source_norm = normalize(source_text)
    by_id = {a.get("id"): a for a in answer.get("claims", []) if isinstance(a, dict)}
    claimed_tags = covered_tags(claims)
    graded, invented = [], 0
    for c in claims:
        a = by_id.get(c["id"], {})
        verdict = a.get("verdict") if a.get("verdict") in ("supported", "contradicted", "not_mentioned") \
            else "not_mentioned"
        quote = str(a.get("quote") or "")[:300]
        if verdict != "not_mentioned" and not quote_found(quote, source_norm):
            invented += 1
            verdict, quote = "not_mentioned", ""
        graded.append({**c, "verdict": verdict, "quote": quote})

    missing = []
    # Checklist answers ("groups", prompt v4) or a free list ("missing", earlier prompts).
    groups = answer.get("groups") if isinstance(answer.get("groups"), list) else []
    found = [g for g in groups if isinstance(g, dict) and g.get("in_dish") is True]
    if isinstance(answer.get("missing"), list):
        found += answer["missing"]
    for m in found:
        if not isinstance(m, dict) or m.get("tag") not in TAG_HINTS or m.get("tag") in claimed_tags:
            continue
        quote = str(m.get("quote") or "")[:300]
        if any(x["tag"] == m["tag"] and x["item"].lower() == str(m.get("item", "")).lower() for x in missing):
            continue  # the same ingredient listed twice
        if quote_found(quote, source_norm):
            missing.append({"tag": m["tag"], "item": str(m.get("item", ""))[:80], "quote": quote})
        else:
            invented += 1

    return {"claims": graded, "missing": missing, "invented_quotes": invented}


def status_of(result: dict) -> str:
    """One status per dish, most serious first."""
    if not result.get("sources_ok"):
        return "no_source"
    claims = result["claims"]
    if any(c["verdict"] == "contradicted" for c in claims):
        return "conflict"
    if result["missing"]:
        return "possible_gap"
    if any(c["kind"] == "contains" and c["verdict"] != "supported" for c in claims):
        return "unsupported"
    return "supported"


STATUS_LABELS = {
    "conflict": "Conflict: a source contradicts a claim",
    "possible_gap": "Possible gap: a source names an allergen the data misses",
    "unsupported": "Unsupported: a 'usually contains' claim is not in the sources",
    "no_source": "No source: every source page was unreachable",
    "supported": "Supported: ready for a person to sign off",
}
STATUS_ORDER = list(STATUS_LABELS)
