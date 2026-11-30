"""Tests for AutoGrow's rules, discovery matching and pull request text (no AI or network)."""
from autogrow import discover, rules
from autogrow import run as grow

SOURCE = "Kuih lapis is steamed from rice flour, coconut milk and sugar. Some add eggs."
EXISTING = [{"id": "satay", "name": "Satay", "aliases": ["sate"], "cuisine": "Malay",
             "sources": [{"url": "https://en.wikipedia.org/wiki/Nasi_lemak"}]}]
CUISINES = {"Malay", "Chinese"}
DRAFT = {
    "name": "Kuih Lapis", "cuisine": "Malay", "aliases": ["layer cake", "Satay"],
    "description": "Steamed layered cake of rice flour, coconut milk and sugar.",
    "contains": [{"tag": "egg", "item": "eggs", "quote": "Some add eggs"},
                 {"tag": "dairy", "item": "butter", "quote": "made with butter"},
                 {"tag": "unicorn", "item": "horn", "quote": ""}],
    "mayContain": [{"tag": "tree_nut", "item": "pandan nuts", "note": ""},
                   {"tag": "egg", "item": "egg wash", "note": "A duplicate group."}],
    "health": {"sugar": "high", "sodium": "low", "cholesterol": "low"},
    "customizations": ["Ask if eggs are used."],
}


def build(draft=DRAFT, dishes=EXISTING):
    return rules.build_entry(draft, "Kuih lapis", "https://en.wikipedia.org/wiki/Kuih_lapis", SOURCE, dishes, CUISINES)


def test_red_needs_a_real_quote_otherwise_it_becomes_amber():
    entry, problems, log = build()
    assert problems == []
    assert entry["contains"] == [{"tag": "egg", "item": "eggs"}]
    dairy = next(x for x in entry["mayContain"] if x["tag"] == "dairy")
    assert dairy["note"] == rules.DEMOTED_NOTE
    assert log == {"contains_kept": 1, "demoted": 1, "dropped_unknown_tag": 1, "default_notes": 1}


def test_one_entry_per_group_and_red_wins():
    entry, _, _ = build()
    tags = [x["tag"] for x in entry["contains"] + entry["mayContain"]]
    assert sorted(tags) == ["dairy", "egg", "tree_nut"]


def test_entry_shape_matches_the_data_file():
    entry, _, _ = build()
    assert entry["id"] == "kuih-lapis" and entry["verified"] is False and entry["source"] == "curated"
    assert entry["aliases"] == ["layer cake"]  # an alias that is an existing dish's name is dropped
    assert entry["sources"] == [{"title": "Wikipedia: Kuih lapis", "url": "https://en.wikipedia.org/wiki/Kuih_lapis"}]


def test_rejections():
    assert "AI skipped it" in build({"skip": "a place"})[1][0]
    assert any("already in the data" in p for p in build({**DRAFT, "name": "Sate"})[1])
    assert any("unknown cuisine" in p for p in build({**DRAFT, "cuisine": "Martian"})[1])
    assert any("health" in p for p in build({**DRAFT, "health": {"sugar": "lots"}})[1])
    assert any("name" in p for p in build({**DRAFT, "name": "<b>x</b>"})[1])


def test_verification_adds_proven_gaps_and_restores_red():
    entry, _, _ = build()
    result = {"claims": [{"tag": "dairy", "item": "butter", "verdict": "supported", "quote": "x"}],
              "missing": [{"tag": "wheat", "item": "flour", "quote": "wheat flour"},
                          {"tag": "egg", "item": "egg", "quote": "eggs"}]}  # egg is already covered
    final, problems, added = rules.merge_verification(entry, result)
    assert problems == [] and added == 1
    assert {"tag": "wheat", "item": "flour"} in final["contains"]
    assert {"tag": "dairy", "item": "butter"} in final["contains"]
    assert all(x["tag"] != "dairy" for x in final["mayContain"])
    assert entry["contains"] == [{"tag": "egg", "item": "eggs"}]  # the input is not changed


def test_a_contradiction_rejects_the_dish():
    entry, _, _ = build()
    result = {"claims": [{"tag": "egg", "item": "eggs", "verdict": "contradicted", "quote": "no eggs"}], "missing": []}
    final, problems, _ = rules.merge_verification(entry, result)
    assert final is None and "contradicts" in problems[0]


def test_append_only_and_unique():
    entry, _, _ = build()
    out, problems = rules.append_safely(EXISTING, [entry])
    assert problems == [] and out[0] == EXISTING[0] and out[1]["id"] == "kuih-lapis"
    assert "share an id" in rules.append_safely(EXISTING, [entry, entry])[1][0]


def test_discovery_matches_names_aliases_and_wikipedia_titles():
    known = discover.known_names(EXISTING)
    assert {"satay", "sate", "nasilemak"} <= known
    assert discover.norm_name("Sarsaparilla (drink)") == "sarsaparilla"


def test_picker_only_keeps_numbered_shortlist_entries(monkeypatch):
    cands = [{"title": "Singapore", "description": "", "views": 9}, {"title": "Apam balik", "description": "", "views": 5}]
    answer = {"articles": [{"n": 1, "add": False}, {"n": 2, "add": True}, {"n": 99, "add": True}, {"title": "Laksa"}]}
    monkeypatch.setattr(grow, "ask", lambda *a, **k: answer)
    kept, decisions = grow.pick(cands, EXISTING, None, "key", {})
    assert [c["title"] for c in kept] == ["Apam balik"] and len(decisions) == 2


def test_pull_request_text():
    entry, _, _ = build()
    rec = {"title": "Kuih lapis", "url": "https://en.wikipedia.org/wiki/Kuih_lapis", "status": "accepted",
           "entry": entry, "views": 1234, "verify_status": "supported", "gaps_added": 0, "reasons": []}
    body = grow.pr_body({"candidates": 700, "records": [rec, {"title": "Singapore", "status": "rejected",
                         "reasons": ["AI skipped it: a place"]}], "checks": {"app tests": {"passed": True}}})
    assert "**1 new dishes**" in body and "| 1,234 |" in body and "eggs (egg)" in body
    assert "- Singapore: AI skipped it: a place" in body
