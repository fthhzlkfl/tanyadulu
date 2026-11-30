"""Tests for the parts of AutoVerify that do not call the AI or the network."""
import random

from autoverify import checker, evaluate, report, sources

DISH = {
    "id": "satay", "name": "Satay", "cuisine": "Malay", "description": "Grilled skewers.",
    "contains": [{"tag": "peanut", "item": "peanut sauce"}, {"tag": "chicken", "item": "chicken skewers"}],
    "mayContain": [{"tag": "shellfish", "item": "belacan", "note": "Some add it."}],
    "sources": [{"title": "x", "url": "https://en.wikipedia.org/wiki/Satay"}],
}
SOURCE = "Satay is chicken satay grilled on skewers and served with a peanut sauce. Many cooks add kicap manis."


def test_build_claims_numbers_contains_then_may_contain():
    claims = checker.build_claims(DISH)
    assert [(c["id"], c["kind"], c["tag"]) for c in claims] == [
        (1, "contains", "peanut"), (2, "contains", "chicken"), (3, "may contain", "shellfish")]


def test_quote_check_ignores_case_and_punctuation_but_rejects_invented_text():
    norm = checker.normalize(SOURCE)
    assert checker.quote_found("served with a Peanut-Sauce", norm)
    assert not checker.quote_found("served with satay sauce made from cashews", norm)
    assert not checker.quote_found("a", norm)  # too short to prove anything


def test_grade_downgrades_invented_quotes_and_counts_them():
    claims = checker.build_claims(DISH)
    answer = {"claims": [
        {"id": 1, "verdict": "supported", "quote": "served with a peanut sauce"},
        {"id": 2, "verdict": "supported", "quote": "made with free-range chicken thighs"},  # not in the source
        {"id": 3, "verdict": "not_mentioned", "quote": ""},
    ], "missing": []}
    g = checker.grade(DISH, claims, answer, SOURCE)
    assert [c["verdict"] for c in g["claims"]] == ["supported", "not_mentioned", "not_mentioned"]
    assert g["invented_quotes"] == 1


def test_grade_keeps_missing_only_for_new_groups_with_real_quotes():
    claims = checker.build_claims(DISH)
    answer = {"claims": [], "missing": [
        {"tag": "soy", "item": "kicap manis", "quote": "Many cooks add kicap manis"},  # new group, real quote
        {"tag": "peanut", "item": "peanuts", "quote": "peanut sauce"},                 # group already claimed
        {"tag": "dairy", "item": "butter", "quote": "brushed with butter"},           # quote not in source
        {"tag": "unicorn", "item": "x", "quote": "Satay"},                            # unknown group
    ]}
    g = checker.grade(DISH, claims, answer, SOURCE)
    assert g["missing"] == [{"tag": "soy", "item": "kicap manis", "quote": "Many cooks add kicap manis"}]
    assert g["invented_quotes"] == 1


def test_unknown_verdicts_count_as_not_mentioned():
    claims = checker.build_claims(DISH)
    g = checker.grade(DISH, claims, {"claims": [{"id": 1, "verdict": "probably", "quote": "x"}]}, SOURCE)
    assert g["claims"][0]["verdict"] == "not_mentioned"


def _result(**kw):
    base = {"sources_ok": True, "missing": [], "claims": [
        {"kind": "contains", "verdict": "supported"}, {"kind": "may contain", "verdict": "not_mentioned"}]}
    return {**base, **kw}


def test_status_most_serious_first():
    assert checker.status_of(_result()) == "supported"  # an unmentioned "may contain" is normal
    assert checker.status_of(_result(claims=[{"kind": "contains", "verdict": "not_mentioned"}])) == "unsupported"
    assert checker.status_of(_result(missing=[{"tag": "soy"}])) == "possible_gap"
    assert checker.status_of(_result(missing=[{"tag": "soy"}], claims=[
        {"kind": "may contain", "verdict": "contradicted"}])) == "conflict"
    assert checker.status_of(_result(sources_ok=False)) == "no_source"


def test_wiki_title_and_html_to_text():
    assert sources.wiki_title("https://en.wikipedia.org/wiki/Char_kway_teow") == "Char kway teow"
    assert sources.wiki_title("https://rasamalaysia.com/char-kway-teow/") is None
    page = "<html><script>var x=1</script><nav>Menu</nav><p>2 tbsp <b>soy</b> sauce</p><li>1&nbsp;egg</li></html>"
    text = sources.html_to_text(page)
    assert "soy sauce" in " ".join(text.split()) and "egg" in text
    assert "var x" not in text and "Menu" not in text


def test_fetch_uses_the_cache(tmp_path):
    url = "https://example.com/recipe"
    first = sources.Source(url, True, "cached recipe text " * 20)
    import hashlib, json
    path = tmp_path / (hashlib.sha256(url.encode()).hexdigest()[:24] + ".json")
    path.write_text(json.dumps(first.__dict__), encoding="utf-8")
    assert sources.fetch(url, tmp_path).text == first.text  # no network call needed


def _data():
    graded = checker.grade(DISH, checker.build_claims(DISH), {"claims": [
        {"id": 1, "verdict": "supported", "quote": "peanut sauce"},
        {"id": 2, "verdict": "contradicted", "quote": "chicken satay"}]}, SOURCE)
    r = {"id": "satay", "name": "Satay <b>", "cuisine": "Malay", "sources_ok": True, "verified": False,
         "sources": [{"url": "https://en.wikipedia.org/wiki/Satay", "ok": True, "error": ""}], **graded}
    r["status"] = checker.status_of(r)
    return {"generated_at": "2026-11-30 10:00 UTC", "seconds": 1, "stats": {}, "results": [r]}


def test_reports_list_flagged_dishes_and_escape_html():
    data = _data()
    md = report.markdown(data)
    assert "- [ ] **Satay <b>** (Conflict)" in md and "contradicted: chicken skewers" in md
    page = report.dashboard(data)
    assert "Satay &lt;b&gt;" in page and "Satay <b>" not in page
    assert 'data-status="conflict"' in page


def test_planted_false_claim_is_absent_from_the_source():
    rng = random.Random(1)
    for _ in range(20):
        tag, item = evaluate.plant_false_claim(DISH, SOURCE, rng)
        assert tag not in {"peanut", "chicken", "shellfish"}
        assert tag != "peanut" and "peanut" not in item


def test_mutate_adds_false_and_removes_true_claim():
    baseline = {"claims": [{"item": "peanut sauce", "verdict": "supported"},
                           {"item": "chicken skewers", "verdict": "supported"}]}
    true_claim = evaluate.pick_true_claim(DISH, baseline)
    assert true_claim["item"] == "peanut sauce"
    d = evaluate.mutate(DISH, ("sesame", "toasted sesame seeds"), true_claim)
    items = [x["item"] for x in d["contains"]]
    assert "toasted sesame seeds" in items and "peanut sauce" not in items
    assert [x["item"] for x in DISH["contains"]] == ["peanut sauce", "chicken skewers"]  # original untouched
