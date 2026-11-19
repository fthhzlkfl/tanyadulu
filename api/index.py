"""TanyaDulu backend: one endpoint that asks Gemini (with Google Search grounding)
for a dish's typical ingredients, in the same format as src/data/dishes.json.

It never returns a verdict and never receives the user's profile. Colours are
decided in the frontend by getVerdict().
"""
import json
import os
import re

import httpx
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

TAGS = [
    "peanut", "tree_nut", "shellfish", "mollusc", "fish", "egg", "dairy", "wheat",
    "soy", "sesame", "pork", "lard", "alcohol", "beef", "chicken", "mutton",
]
LEVELS = ["low", "medium", "high"]
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

PROMPT = """You are a food-ingredient researcher for Malaysian and Singaporean hawker food.
Use Google Search to find how the dish "{name}" is TYPICALLY prepared at stalls in Malaysia/Singapore.

Reply with ONLY one JSON object, no markdown, in exactly this shape:
{{
  "found": true,
  "name": "canonical dish name",
  "cuisine": "Malay | Chinese | Indian | Peranakan | Dessert | Other",
  "description": "one plain sentence",
  "contains":   [{{"tag": "<tag>", "item": "plain ingredient name"}}],
  "mayContain": [{{"tag": "<tag>", "item": "plain ingredient name", "note": "one short sentence on why it is a hidden risk"}}],
  "health": {{"sugar": "low|medium|high", "sodium": "low|medium|high", "cholesterol": "low|medium|high"}},
  "customizations": ["short practical ordering tip"]
}}

Rules:
- Allowed tags ONLY: {tags}. Soy sauce counts as both "soy" and "wheat". Belacan, dried shrimp and prawn paste are "shellfish". Cockles, squid and oyster sauce are "mollusc". Anchovies and fish sauce are "fish". Ghee and condensed milk are "dairy". Candlenut is "tree_nut". Rice, rice flour and rice noodles (bihun, kway teow, laksa noodles) are NOT "wheat". Coconut is not a "tree_nut". Cornstarch, cornflour and tapioca are NOT "wheat".
- "contains" = in the standard recipe almost always. "mayContain" = common hidden ingredients that vary by stall.
- When unsure, put it in "mayContain" rather than leaving it out.
- If "{name}" is not a recognisable food or drink, reply {{"found": false}}.
"""

def _load_local_env() -> None:
    """Local dev only: read .env (gitignored). On Vercel, env vars come from project settings."""
    path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8-sig") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


_load_local_env()
app = FastAPI(title="TanyaDulu API")
_cache: dict[str, dict] = {}


class CheckRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)


@app.get("/api/health")
def health():
    return {"ok": True, "ai": bool(os.environ.get("GEMINI_API_KEY"))}


@app.post("/api/check-dish")
async def check_dish(req: CheckRequest):
    key = req.name.strip().lower()
    if key in _cache:
        return _cache[key]
    dish = await ask_gemini(req.name.strip())
    _cache[key] = dish
    return dish


# Primary model, then a faster backup if the primary is slow, busy or over quota.
# Both stay inside Vercel's 30-second function limit (see vercel.json).
PRIMARY_TIMEOUT = 15
FALLBACK_TIMEOUT = 12


async def ask_gemini(name: str) -> dict:
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(503, "AI check is not configured.")
    models = [
        os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite"),
        os.environ.get("GEMINI_FALLBACK_MODEL", "gemini-3.1-flash-lite"),
    ]
    grounded = os.environ.get("GEMINI_GROUNDING") == "1"
    body = {
        "contents": [{"parts": [{"text": PROMPT.format(name=name, tags=", ".join(TAGS))}]}],
        "generationConfig": {"temperature": 0.2},
    }
    # Google Search grounding is not in the Gemini free tier (returns 429), so it is opt-in.
    # JSON mode cannot be combined with grounding, so it is used only when grounding is off.
    if grounded:
        body["tools"] = [{"google_search": {}}]
    else:
        body["generationConfig"]["responseMimeType"] = "application/json"

    last_error = HTTPException(502, "AI service unreachable.")
    async with httpx.AsyncClient() as client:
        for model, timeout in zip(models, (PRIMARY_TIMEOUT, FALLBACK_TIMEOUT)):
            try:
                r = await client.post(GEMINI_URL.format(model=model), json=body,
                                      headers={"x-goog-api-key": api_key}, timeout=timeout)
            except httpx.TimeoutException:
                last_error = HTTPException(504, "The AI took too long to answer. Try again.")
                continue
            except httpx.HTTPError:
                last_error = HTTPException(502, "AI service unreachable.")
                continue
            if r.status_code == 200:
                try:
                    return parse_response(r.json(), name)
                except HTTPException as e:
                    last_error = e
                    continue
            last_error = (HTTPException(429, "AI free quota reached. Try again later.") if r.status_code == 429
                          else HTTPException(502, f"AI service error ({r.status_code})."))
    raise last_error


def parse_response(data: dict, name: str) -> dict:
    try:
        cand = data["candidates"][0]
        text = "".join(p.get("text", "") for p in cand["content"]["parts"])
    except (KeyError, IndexError, TypeError):
        raise HTTPException(502, "AI returned no answer.")

    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        raise HTTPException(502, "AI answer was not readable.")
    try:
        raw = json.loads(match.group(0))
    except json.JSONDecodeError:
        raise HTTPException(502, "AI answer was not readable.")

    if not raw.get("found", True):
        return {"found": False, "name": name}

    def clean_items(items, with_note):
        out = []
        for x in items if isinstance(items, list) else []:
            if isinstance(x, dict) and x.get("tag") in TAGS and x.get("item"):
                item = {"tag": x["tag"], "item": str(x["item"])[:120]}
                if with_note:
                    item["note"] = str(x.get("note", ""))[:200]
                out.append(item)
        return out

    health = raw.get("health") if isinstance(raw.get("health"), dict) else {}
    meta = cand.get("groundingMetadata", {}) or {}
    sources, seen = [], set()
    for chunk in meta.get("groundingChunks", []) or []:
        web = chunk.get("web") or {}
        if web.get("uri") and web["uri"] not in seen:
            seen.add(web["uri"])
            sources.append({"title": web.get("title") or "Source", "url": web["uri"]})

    return {
        "found": True,
        "id": "ai-" + re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"),
        "name": str(raw.get("name") or name)[:80],
        "cuisine": str(raw.get("cuisine") or "Other")[:30],
        "aliases": [],
        "description": str(raw.get("description") or "")[:300],
        "contains": clean_items(raw.get("contains"), with_note=False),
        "mayContain": clean_items(raw.get("mayContain"), with_note=True),
        "health": {f: health.get(f) if health.get(f) in LEVELS else "medium"
                   for f in ("sugar", "sodium", "cholesterol")},
        "customizations": [str(c)[:160] for c in (raw.get("customizations") or [])][:4],
        "sources": sources[:5],
        "verified": False,
        "source": "ai",
    }
