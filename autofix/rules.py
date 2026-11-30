"""Safety rules for AI-drafted changes to the dish data, and applying the accepted ones.

The core rule: AutoFix may only ADD a warning. It never removes an ingredient, never moves
one from "contains" to "may contain", and never touches a dish's other fields. Every
change the AI drafts must also match a finding AutoVerify proved with a quote. Anything
else is rejected here, in plain code, before a person sees it.
"""
from __future__ import annotations

import copy
import re

from autoverify.checker import TAG_HINTS, covered_tags

LISTS = ("contains", "mayContain")
MAX_ITEM = 60
MAX_NOTE = 160


def dish_tags(dish: dict) -> set[str]:
    claims = [{"tag": x["tag"]} for key in LISTS for x in dish.get(key, [])]
    return covered_tags(claims)


def check_edit(dish: dict, edit: dict, findings: list[dict]) -> str | None:
    """None when the edit is safe to propose; otherwise the reason it was rejected."""
    if not isinstance(edit, dict):
        return "not an edit"
    if edit.get("action") != "add":
        return "only additions are allowed; removals and downgrades need a person"
    tag, target = edit.get("tag"), edit.get("list")
    if tag not in TAG_HINTS:
        return f"unknown allergen group '{tag}'"
    if target not in LISTS:
        return f"unknown list '{target}'"
    finding = next((f for f in findings if f["tag"] == tag), None)
    if finding is None:
        return f"no AutoVerify evidence for '{tag}' in this dish"
    if tag in dish_tags(dish):
        return f"'{tag}' is already covered by the dish"
    item = str(edit.get("item") or "").strip()
    if not 2 <= len(item) <= MAX_ITEM or re.search(r"[<>{}]", item):
        return "ingredient name is empty, too long or has odd characters"
    note = str(edit.get("note") or "").strip()
    if target == "mayContain" and not 10 <= len(note) <= MAX_NOTE:
        return "a 'may contain' entry needs a short note (10 to 160 characters)"
    return None


def to_entry(edit: dict) -> dict:
    entry = {"tag": edit["tag"], "item": str(edit["item"]).strip()}
    if edit["list"] == "mayContain":
        entry["note"] = str(edit["note"]).strip()
    return entry


def apply_edits(dishes: list[dict], accepted: list[dict]) -> list[dict]:
    """A copy of the dish list with the accepted additions appended; the input list is not changed.
    Each edit is marked "applied" True or False (False when an earlier edit already covered its group)."""
    out = copy.deepcopy(dishes)
    by_id = {d["id"]: d for d in out}
    for e in accepted:
        dish = by_id[e["dish_id"]]
        e["applied"] = e["tag"] not in dish_tags(dish)
        if e["applied"]:
            dish[e["list"]].append(to_entry(e))
    return out


def safety_holds(before: list[dict], after: list[dict]) -> list[str]:
    """Final check over the whole file: every dish keeps every claim it had, and no other field changed."""
    problems = []
    after_by_id = {d["id"]: d for d in after}
    if len(after) != len(before):
        problems.append("the number of dishes changed")
    for old in before:
        new = after_by_id.get(old["id"])
        if new is None:
            problems.append(f"{old['id']}: dish removed")
            continue
        for key in LISTS:
            if new[key][: len(old[key])] != old[key]:
                problems.append(f"{old['id']}: existing '{key}' entries were changed or removed")
        others_old = {k: v for k, v in old.items() if k not in LISTS}
        others_new = {k: v for k, v in new.items() if k not in LISTS}
        if others_old != others_new:
            problems.append(f"{old['id']}: a field other than the ingredient lists changed")
    return problems
