"""Find dishes the app does not have yet, ranked by how often people read about them.

Candidates come from Wikipedia's lists of Malaysian and Singaporean dishes. Each linked
article's page views over the last 30 days measure how popular the dish is, so the
ranking is a public number, not an AI opinion.
"""
from __future__ import annotations

import re

import httpx

from autoverify.sources import BOT_UA

API = "https://en.wikipedia.org/w/api.php"
LISTS = ("List of Malaysian dishes", "List of Singaporean dishes")


def norm_name(text: str) -> str:
    """A dish name reduced to letters and digits, for matching 'Ais Kacang' with 'ais kacang'."""
    text = re.sub(r"\(.*?\)", " ", text.lower())
    return re.sub(r"[^a-z0-9]+", "", text)


def known_names(dishes: list[dict]) -> set[str]:
    """Every name, alias and Wikipedia title already in the data."""
    names = set()
    for d in dishes:
        names.add(norm_name(d["name"]))
        names.update(norm_name(a) for a in d.get("aliases", []))
        for s in d.get("sources", []):
            m = re.search(r"wikipedia\.org/wiki/([^#?]+)", s.get("url", ""))
            if m:
                names.add(norm_name(m.group(1).replace("_", " ")))
    names.discard("")
    return names


def _linked_pages(client: httpx.Client, list_title: str) -> dict[str, dict]:
    """Articles linked from one list page, with their description and 30-day page views."""
    params = {"action": "query", "generator": "links", "titles": list_title, "gpllimit": "max",
              "gplnamespace": 0, "prop": "pageviews|description|pageprops", "pvipdays": 30,
              "redirects": 1, "format": "json", "formatversion": 2}
    pages: dict[str, dict] = {}
    cont: dict = {}
    for _ in range(60):  # follow the API's continuation until every batch is in
        r = client.get(API, params={**params, **cont}, headers={"User-Agent": BOT_UA}, timeout=30)
        r.raise_for_status()
        data = r.json()
        for p in data.get("query", {}).get("pages", []):
            if p.get("missing") or "disambiguation" in (p.get("pageprops") or {}):
                continue
            page = pages.setdefault(p["title"], {"title": p["title"], "description": "", "views": 0})
            page["description"] = page["description"] or p.get("description", "")
            page["views"] += sum(v or 0 for v in (p.get("pageviews") or {}).values())
        if "continue" not in data:
            break
        cont = data["continue"]
    return pages


def candidates(dishes: list[dict], client: httpx.Client) -> list[dict]:
    """Linked articles not already in the data, most read first."""
    pages: dict[str, dict] = {}
    for title in LISTS:
        for t, p in _linked_pages(client, title).items():
            if t in pages:
                pages[t]["views"] = max(pages[t]["views"], p["views"])
            else:
                pages[t] = p
    known = known_names(dishes)
    fresh = [p for p in pages.values() if norm_name(p["title"]) not in known and p["views"] > 0]
    return sorted(fresh, key=lambda p: -p["views"])
