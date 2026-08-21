#!/usr/bin/env python3
"""
Download missing major Indian bank SVG logos using Wikimedia Commons API.

Uses the Commons API to search for the actual file names, then downloads them
via the Special:Redirect/file/ endpoint. Verifies SVG validity.
"""
import os
import re
import sys
import time
import urllib.parse
import urllib.request

DEST = "/home/z/my-project/public/bank-logos"
os.makedirs(DEST, exist_ok=True)

UA = "NajimSalesBot/1.0 (https://najimsales.com; contact: hello@najimsales.com)"

# (slug, [list of search queries in priority order])
# We'll try each query in order until we find an SVG file.
MISSING_BANKS = [
    ("bank-of-baroda", [
        "Bank of Baroda logo", "Bankofbaroda", "Bank of Baroda",
    ]),
    ("idbi-bank", [
        "IDBI Bank logo", "IDBI Bank", "IDBI",
    ]),
    ("uco-bank", [
        "UCO Bank logo", "UCO Bank", "UCOBank",
    ]),
    ("hsbc-india", [
        "HSBC logo 2018", "HSBC logo", "HSBC",
    ]),
    ("standard-chartered", [
        "Standard Chartered logo", "Standard Chartered",
    ]),
    ("south-indian-bank", [
        "South Indian Bank logo", "South Indian Bank",
    ]),
    ("city-union-bank", [
        "City Union Bank logo", "City Union Bank",
    ]),
    ("sbm-bank-india", [
        "SBM Bank India logo", "SBM Bank India", "SBM Bank",
    ]),
    ("syndicate-bank", [
        "Syndicate Bank logo", "Syndicate Bank",
    ]),
    ("indian-bank", [
        "Indian Bank logo", "Indian Bank",
    ]),
    ("bank-of-india", [
        "Bank of India logo", "Bankofindia",
    ]),
    ("central-bank-of-india", [
        "Central Bank of India logo", "Central Bank of India",
    ]),
    ("dhanlaxmi-bank", [
        "Dhanlaxmi Bank logo", "Dhanlaxmi Bank",
    ]),
    ("lakshmi-vilas-bank", [
        "Lakshmi Vilas Bank logo", "Lakshmi Vilas Bank",
    ]),
    ("catholic-syrian-bank", [
        "Catholic Syrian Bank logo", "CSB Bank logo",
    ]),
    ("karnataka-bank", [
        "Karnataka Bank logo", "Karnataka Bank",
    ]),
    ("kotak-mahindra-bank", [
        "Kotak Mahindra Bank logo", "Kotak Mahindra Bank",
    ]),
    ("indian-overseas-bank", [
        "Indian Overseas Bank logo", "Indian Overseas Bank",
    ]),
    ("uco-bank-alt", [
        "UCO Bank", "UCOBank logo",
    ]),
]


def http_get(url):
    """GET request with User-Agent."""
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def search_commons_svg(query):
    """Search Wikimedia Commons for SVG files matching the query.
    Returns a list of file titles (e.g. 'File:Bank of Baroda logo.svg').
    """
    api_url = (
        "https://commons.wikimedia.org/w/api.php?"
        + urllib.parse.urlencode({
            "action": "query",
            "format": "json",
            "list": "search",
            "srsearch": query + " filetype:bitmap|drawing|svg",
            "srnamespace": "6",  # File namespace
            "srlimit": "10",
        })
    )
    try:
        data = http_get(api_url).decode("utf-8", errors="replace")
        import json
        result = json.loads(data)
        titles = [hit["title"] for hit in result.get("query", {}).get("search", [])]
        # Filter to SVG files only
        svg_titles = [t for t in titles if t.lower().endswith(".svg")]
        return svg_titles
    except Exception as e:
        print(f"  search error: {e}", file=sys.stderr)
        return []


def download_svg(file_title, slug):
    """Download a Wikimedia Commons file by its File: title via Special:Redirect/file/."""
    # Strip "File:" prefix and convert spaces to underscores
    filename = file_title
    if filename.startswith("File:"):
        filename = filename[5:]
    filename_underscores = filename.replace(" ", "_")
    encoded = urllib.parse.quote(filename_underscores)
    url = f"https://commons.wikimedia.org/wiki/Special:Redirect/file/{encoded}"
    out = os.path.join(DEST, f"{slug}.svg")
    try:
        data = http_get(url)
        # Verify it's SVG
        head = data[:500].decode("utf-8", errors="replace")
        if "<svg" not in head.lower() and "<?xml" not in head.lower():
            print(f"  NOT SVG (got {len(data)} bytes, head starts: {head[:80]!r})")
            return False
        with open(out, "wb") as f:
            f.write(data)
        print(f"  ok ({len(data)} bytes) ← {filename}")
        return True
    except Exception as e:
        print(f"  download error: {e}", file=sys.stderr)
        return False


def main():
    ok_count = 0
    for slug, queries in MISSING_BANKS:
        out = os.path.join(DEST, f"{slug}.svg")
        if slug in ("uco-bank-alt", "catholic-syrian-bank"):
            # Skip — these are alternate names; we'll add as alias in lookup
            pass
        if os.path.exists(out) and os.path.getsize(out) > 100:
            print(f"✓ {slug} (already exists, {os.path.getsize(out)} bytes)")
            ok_count += 1
            continue
        print(f"→ {slug}")
        found = False
        for q in queries:
            print(f"  searching: {q}")
            svg_files = search_commons_svg(q)
            if not svg_files:
                time.sleep(0.5)
                continue
            print(f"  found {len(svg_files)} SVG candidates: {svg_files[:3]}")
            for candidate in svg_files:
                # Skip very generic names that are unlikely to be the actual logo
                if "logo" not in candidate.lower() and slug.replace("-", " ") not in candidate.lower():
                    continue
                if download_svg(candidate, slug):
                    found = True
                    ok_count += 1
                    break
            if found:
                break
            time.sleep(0.5)
        if not found:
            print(f"  ✗ NO SVG FOUND for {slug}")
        time.sleep(0.5)

    print(f"\n=== Successfully downloaded {ok_count} SVGs ===")
    # Final inventory
    print("\n=== Final Indian bank logo inventory ===")
    for f in sorted(os.listdir(DEST)):
        if f.endswith(".svg"):
            size = os.path.getsize(os.path.join(DEST, f))
            print(f"  {f:50s} {size:>8} bytes")


if __name__ == "__main__":
    main()
