"""Turn an AI draft into a dish entry the app can use, under fixed safety rules.

The rules, all in plain code:
- A "usually contains" ingredient stays Red only when its quote is really in the source.
  An unproven one is moved to "may contain" (Amber): a warning is never thrown away.
- Ingredients a second, independent AutoVerify pass finds with a proven quote are added.
- A draft is rejected when the source contradicts it, when a required field is missing or
  malformed, or when the dish (or one of its names) is already in the data.
- Existing dishes are never touched; new dishes are only appended.
"""
from __future__ import annotations

import copy
import re

from autoverify.checker import TAG_HINTS, covered_tags, normalize, quote_found

from .discover import norm_name

LEVELS = ("low", "medium", "high")
DEMOTED_NOTE = "Often part of this dish, but the source does not confirm it."
DEFAULT_NOTE = "Some cooks add this; ask the stall or restaurant."
ODD = re.compile(r"[<>{}\[\]|]")


def slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def _text(value, low: int, high: int) -> str | None:
    s = " ".join(str(value or "").split())
    return s if low <= len(s) <= high and not ODD.search(s) else None


def build_entry(draft: dict, title: str, url: str, source_text: str, dishes: list[dict],
                cuisines: set[str]) -> tuple[dict | None, list[str], dict]:
    """(entry or None, reasons it was rejected, counts of what the rules changed)."""
    log = {"contains_kept": 0, "demoted": 0, "dropped_unknown_tag": 0, "default_notes": 0}
    problems = []
    if not isinstance(draft, dict) or draft.get("skip"):
        return None, [f"AI skipped it: {(draft or {}).get('skip', 'no draft')}"], log

    name = _text(draft.get("name") or title, 2, 60)
    if not name:
        problems.append("name is missing or malformed")
    taken = {norm_name(d["name"]) for d in dishes} | {norm_name(a) for d in dishes for a in d.get("aliases", [])}
    if name and norm_name(name) in taken:
        problems.append(f"'{name}' is already in the data")
    ids = {d["id"] for d in dishes}
    dish_id = slug(name or "")
    if name and dish_id in ids:
        problems.append(f"id '{dish_id}' is already used")
    cuisine = draft.get("cuisine")
    if cuisine not in cuisines:
        problems.append(f"unknown cuisine '{cuisine}'")
    description = _text(draft.get("description"), 10, 160)
    if not description:
        problems.append("description is missing or too long")
    health = draft.get("health") if isinstance(draft.get("health"), dict) else {}
    if any(health.get(k) not in LEVELS for k in ("sugar", "sodium", "cholesterol")):
        problems.append("health levels are missing")

    aliases = []
    for a in draft.get("aliases") or []:
        a = _text(a, 2, 60)
        if a and norm_name(a) not in taken and norm_name(a) != norm_name(name or "") \
                and a.lower() not in (x.lower() for x in aliases):
            aliases.append(a)
    source_norm = normalize(source_text)

    contains, may = [], []
    for x in draft.get("contains") or []:
        if not isinstance(x, dict) or x.get("tag") not in TAG_HINTS:
            log["dropped_unknown_tag"] += 1
            continue
        item = _text(x.get("item"), 2, 60)
        if not item:
            continue
        if quote_found(str(x.get("quote") or ""), source_norm):
            contains.append({"tag": x["tag"], "item": item})
            log["contains_kept"] += 1
        else:  # not proven: keep the warning, but as Amber
            may.append({"tag": x["tag"], "item": item, "note": DEMOTED_NOTE})
            log["demoted"] += 1
    for x in draft.get("mayContain") or []:
        if not isinstance(x, dict) or x.get("tag") not in TAG_HINTS:
            log["dropped_unknown_tag"] += 1
            continue
        item = _text(x.get("item"), 2, 60)
        if not item:
            continue
        note = _text(x.get("note"), 10, 160)
        if not note:
            note = DEFAULT_NOTE
            log["default_notes"] += 1
        may.append({"tag": x["tag"], "item": item, "note": note})

    contains = _one_per_group(contains)
    red = {x["tag"] for x in contains}
    may = [x for x in _one_per_group(may) if x["tag"] not in red]

    if problems:
        return None, problems, log
    entry = {
        "id": dish_id, "name": name, "cuisine": cuisine, "aliases": aliases[:4], "description": description,
        "contains": contains, "mayContain": may,
        "health": {k: health[k] for k in ("sugar", "sodium", "cholesterol")},
        "customizations": [c for c in (_text(c, 5, 120) for c in (draft.get("customizations") or [])) if c][:3],
        "sources": [{"title": f"Wikipedia: {title}", "url": url}],
        "verified": False, "source": "curated",
    }
    return entry, [], log


def _one_per_group(xs: list[dict]) -> list[dict]:
    seen, out = set(), []
    for x in xs:
        if x["tag"] not in seen:
            seen.add(x["tag"])
            out.append(x)
    return out


def merge_verification(entry: dict, result: dict) -> tuple[dict | None, list[str], int]:
    """Apply the second, independent check: add proven gaps; reject on a contradiction.
    Returns (entry or None, reasons, number of groups added)."""
    conflicts = [c for c in result.get("claims", []) if c.get("verdict") == "contradicted"]
    if conflicts:
        return None, [f"the source contradicts '{c['item']}': \"{c['quote']}\"" for c in conflicts], 0
    out = copy.deepcopy(entry)
    added = 0
    for m in result.get("missing", []):
        claims = [{"tag": x["tag"]} for k in ("contains", "mayContain") for x in out[k]]
        if m["tag"] in TAG_HINTS and m["tag"] not in covered_tags(claims) and m.get("quote"):
            out["contains"].append({"tag": m["tag"], "item": _text(m["item"], 2, 60) or m["tag"]})
            added += 1
    # A Red claim the rules moved to Amber goes back to Red when the second check proves it.
    for c in result.get("claims", []):
        x = next((x for x in out["mayContain"] if x["tag"] == c.get("tag") and x["note"] == DEMOTED_NOTE), None)
        if x and c.get("verdict") == "supported":
            out["mayContain"].remove(x)
            out["contains"].append({"tag": x["tag"], "item": x["item"]})
    return out, [], added


def append_safely(dishes: list[dict], new: list[dict]) -> tuple[list[dict], list[str]]:
    """The dish list with new entries appended, plus any problem with the result."""
    out = copy.deepcopy(dishes) + copy.deepcopy(new)
    problems = []
    if out[: len(dishes)] != dishes:
        problems.append("an existing dish changed")
    ids = [d["id"] for d in out]
    if len(ids) != len(set(ids)):
        problems.append("two dishes share an id")
    names = [norm_name(d["name"]) for d in out]
    if len(names) != len(set(names)):
        problems.append("two dishes share a name")
    return out, problems
