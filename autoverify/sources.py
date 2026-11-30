"""Fetch the text of a dish's cited source pages.

Wikipedia articles are read through the official MediaWiki API (plain-text extracts),
which Wikimedia asks automated tools to use. Other pages are downloaded and stripped
to visible text. Every result is cached on disk so weekly runs only re-download pages
when the cache is cleared.
"""
from __future__ import annotations

import hashlib
import html
import json
import re
import time
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import unquote, urlparse

import httpx

# Wikimedia blocks generic browser user agents; it asks bots to identify themselves.
BOT_UA = "TanyaDulu-AutoVerify/1.0 (https://github.com/fthhzlkfl/tanyadulu)"
BROWSER_UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
              "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")
MAX_CHARS = 20_000  # per page; enough for a recipe's ingredient list and method
MAX_AGE_DAYS = 5


@dataclass
class Source:
    url: str
    ok: bool
    text: str = ""
    error: str = ""


def html_to_text(page: str) -> str:
    """Visible text of an HTML page, without scripts, styles or navigation."""
    page = re.sub(r"(?is)<(script|style|noscript|svg|nav|footer|header|form)\b.*?</\1>", " ", page)
    page = re.sub(r"(?i)<br\s*/?>|</(p|li|h\d|div|tr)>", "\n", page)
    page = re.sub(r"<[^>]+>", " ", page)
    page = html.unescape(page)
    page = re.sub(r"[ \t\r\f\v]+", " ", page)
    page = re.sub(r"\n\s*\n+", "\n", page)
    return page.strip()


def wiki_title(url: str) -> str | None:
    parts = urlparse(url)
    if not parts.netloc.endswith("wikipedia.org") or not parts.path.startswith("/wiki/"):
        return None
    return unquote(parts.path[len("/wiki/"):]).replace("_", " ")


def _fetch_wikipedia(client: httpx.Client, url: str, title: str) -> Source:
    api = f"https://{urlparse(url).netloc}/w/api.php"
    r = client.get(api, params={"action": "query", "prop": "extracts", "explaintext": 1,
                                "titles": title, "redirects": 1, "format": "json"},
                   headers={"User-Agent": BOT_UA})
    if r.status_code != 200:
        return Source(url, False, error=f"HTTP {r.status_code}")
    pages = r.json().get("query", {}).get("pages", {})
    text = next(iter(pages.values()), {}).get("extract", "") if pages else ""
    if not text:
        return Source(url, False, error="article not found")
    return Source(url, True, text[:MAX_CHARS])


def _fetch_page(client: httpx.Client, url: str) -> Source:
    r = client.get(url, headers={"User-Agent": BROWSER_UA}, follow_redirects=True)
    if r.status_code != 200:
        return Source(url, False, error=f"HTTP {r.status_code}")
    text = html_to_text(r.text)
    if len(text) < 200:
        return Source(url, False, error="page has almost no text")
    return Source(url, True, text[:MAX_CHARS])


def fetch(url: str, cache_dir: Path, client: httpx.Client | None = None) -> Source:
    """Text of one source page, from the cache when possible."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    path = cache_dir / (hashlib.sha256(url.encode()).hexdigest()[:24] + ".json")
    # Pages are re-read after a few days, so a changed or deleted source is noticed weekly.
    if path.exists() and time.time() - path.stat().st_mtime < MAX_AGE_DAYS * 86400:
        return Source(**json.loads(path.read_text(encoding="utf-8")))

    own = client is None
    client = client or httpx.Client(timeout=25)
    try:
        title = wiki_title(url)
        src = _fetch_wikipedia(client, url, title) if title else _fetch_page(client, url)
    except httpx.HTTPError as e:
        src = Source(url, False, error=type(e).__name__)
    finally:
        if own:
            client.close()

    # Only successful pages are cached, so an unreachable site is retried next run.
    if src.ok:
        path.write_text(json.dumps(src.__dict__), encoding="utf-8")
    return src
