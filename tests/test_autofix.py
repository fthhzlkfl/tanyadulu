"""Tests for AutoFix's safety rules and outputs (no AI or network)."""
from autofix import rules
from autofix.run import cell, findings_for, pr_body

DISH = {
    "id": "satay", "name": "Satay", "cuisine": "Malay", "description": "Grilled skewers.",
    "aliases": [], "health": {"sugar": "medium", "sodium": "high", "cholesterol": "medium"},
    "contains": [{"tag": "peanut", "item": "peanut sauce"}, {"tag": "chicken", "item": "chicken skewers"}],
    "mayContain": [{"tag": "shellfish", "item": "belacan", "note": "Some add it."}],
    "sources": [], "verified": False, "source": "curated",
}
GAPS = [{"id": "g1", "kind": "gap", "tag": "soy", "item": "kicap manis", "quote": "add kicap manis"}]
GOOD = {"action": "add", "tag": "soy", "item": "kicap manis (sweet soy sauce)", "list": "mayContain",
        "note": "Many cooks add sweet soy sauce to the marinade."}


def test_a_safe_addition_backed_by_evidence_passes():
    assert rules.check_edit(DISH, GOOD, GAPS) is None


def test_removals_and_downgrades_are_never_allowed():
    for action in ("remove", "move", "downgrade", None):
        assert "only additions" in rules.check_edit(DISH, {**GOOD, "action": action}, GAPS)


def test_edit_must_match_evidence_and_add_a_new_group():
    assert "no AutoVerify evidence" in rules.check_edit(DISH, {**GOOD, "tag": "sesame"}, GAPS)
    gaps = GAPS + [{"id": "g2", "kind": "gap", "tag": "peanut", "item": "peanuts", "quote": "x"}]
    assert "already covered" in rules.check_edit(DISH, {**GOOD, "tag": "peanut"}, gaps)
    assert "unknown allergen group" in rules.check_edit(DISH, {**GOOD, "tag": "unicorn"}, GAPS)
    assert "unknown list" in rules.check_edit(DISH, {**GOOD, "list": "description"}, GAPS)


def test_generic_meat_is_covered_by_a_named_meat():
    gaps = [{"id": "g1", "kind": "gap", "tag": "meat", "item": "meat", "quote": "x"}]
    assert "already covered" in rules.check_edit(DISH, {**GOOD, "tag": "meat"}, gaps)


def test_item_and_note_limits():
    assert "ingredient name" in rules.check_edit(DISH, {**GOOD, "item": ""}, GAPS)
    assert "ingredient name" in rules.check_edit(DISH, {**GOOD, "item": "<script>"}, GAPS)
    assert "short note" in rules.check_edit(DISH, {**GOOD, "note": "ok"}, GAPS)
    assert rules.check_edit(DISH, {**GOOD, "list": "contains", "note": ""}, GAPS) is None  # contains needs no note


def test_apply_only_appends_and_keeps_the_input_unchanged():
    accepted = [{**GOOD, "dish_id": "satay"}, {**GOOD, "dish_id": "satay", "item": "soy sauce"}]
    after = rules.apply_edits([DISH], accepted)
    assert after[0]["mayContain"][-1] == {"tag": "soy", "item": "kicap manis (sweet soy sauce)",
                                          "note": "Many cooks add sweet soy sauce to the marinade."}
    assert len(after[0]["mayContain"]) == 2  # the second soy edit is a duplicate group and is dropped
    assert len(DISH["mayContain"]) == 1
    assert rules.safety_holds([DISH], after) == []


def test_final_safety_check_catches_removed_or_changed_data():
    removed = rules.apply_edits([DISH], [])
    removed[0]["contains"] = removed[0]["contains"][1:]
    assert any("changed or removed" in p for p in rules.safety_holds([DISH], removed))
    renamed = rules.apply_edits([DISH], [])
    renamed[0]["name"] = "Sate"
    assert any("other than the ingredient lists" in p for p in rules.safety_holds([DISH], renamed))
    assert any("dish removed" in p for p in rules.safety_holds([DISH], []))


def test_findings_and_pull_request_text():
    result = {"sources_ok": True, "missing": [{"tag": "soy", "item": "kicap manis", "quote": "a | b"}],
              "claims": [{"kind": "contains", "tag": "peanut", "item": "peanut sauce", "verdict": "contradicted",
                          "quote": "no peanuts"},
                         {"kind": "contains", "tag": "chicken", "item": "chicken", "verdict": "not_mentioned",
                          "quote": ""},
                         {"kind": "may contain", "tag": "shellfish", "item": "belacan", "verdict": "not_mentioned",
                          "quote": ""}]}
    kinds = [(f["id"], f["kind"]) for f in findings_for(result)]
    assert kinds == [("g1", "gap"), ("c1", "conflict"), ("c2", "unsupported")]
    body = pr_body({"flagged_dishes": 1, "accepted": [{**GOOD, "dish": "Satay", "quote": "a | b"}],
                    "rejected": [], "skipped": [], "advice": [], "checks": {"app tests": {"passed": True}}})
    assert "| Satay | kicap manis (sweet soy sauce) | soy | may contain (Amber) |" in body
    assert '"a \\| b"' in body and cell("x\ny") == "x y"
