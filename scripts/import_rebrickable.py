#!/usr/bin/env python3
"""Import set numbers & names from Rebrickable's official sets.csv(.gz) into web/status.json.

Download sets.csv.gz from: https://rebrickable.com/downloads/

Usage:
  python3 scripts/import_rebrickable.py path/to/sets.csv.gz --min-year 2020 --limit 100
"""

import argparse
import csv
import gzip
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATUS_PATH = os.path.join(ROOT, "web", "status.json")


def open_csv(path):
    if path.endswith(".gz"):
        return gzip.open(path, "rt", encoding="utf-8", errors="replace", newline="")
    return open(path, "r", encoding="utf-8", errors="replace", newline="")


def main():
    parser = argparse.ArgumentParser(description="Import Rebrickable sets into web/status.json")
    parser.add_argument("csv_path", help="Path to sets.csv or sets.csv.gz from rebrickable.com/downloads")
    parser.add_argument("--min-year", type=int, default=2020, help="Only include sets from this year onward")
    parser.add_argument("--min-parts", type=int, default=50, help="Skip tiny polybags/extras below this part count")
    parser.add_argument("--limit", type=int, default=100, help="Max new planned sets to add")
    args = parser.parse_args()

    # Load existing status.json so we preserve all "done" / custom entries
    existing = {"sets": []}
    if os.path.exists(STATUS_PATH):
        with open(STATUS_PATH, "r", encoding="utf-8") as fh:
            existing = json.load(fh)

    by_num = {str(s["modelNumber"]): s for s in existing.get("sets", [])}
    added = 0

    with open_csv(args.csv_path) as fh:
        reader = csv.DictReader(fh)
        rows = list(reader)

    # Newest & largest sets first
    rows.sort(key=lambda r: (int(r.get("year") or 0), int(r.get("num_parts") or 0)), reverse=True)

    for row in rows:
        if added >= args.limit:
            break
        set_num = (row.get("set_num") or "").split("-")[0].strip()
        if not set_num or not set_num.isdigit():
            continue
        year = int(row.get("year") or 0)
        parts = int(row.get("num_parts") or 0)
        if year < args.min_year or parts < args.min_parts:
            continue
        if set_num in by_num:
            if not by_num[set_num].get("imgUrl") and row.get("img_url"):
                by_num[set_num]["imgUrl"] = row["img_url"].strip()
            continue

        by_num[set_num] = {
            "modelNumber": set_num,
            "name": (row.get("name") or f"Set {set_num}").strip(),
            "emoji": "🧱",
            "status": "planned",
            "builds": 1,
            "kitId": None,
            "imgUrl": (row.get("img_url") or "").strip(),
            "notes": f"Rebrickable {year} · {parts} parts",
        }
        added += 1

    # Keep "done" sets at the top, then sort planned newest/numerically
    out_sets = sorted(
        by_num.values(),
        key=lambda s: (0 if s.get("status") == "done" else 1, -int(s["modelNumber"]) if str(s["modelNumber"]).isdigit() else 0),
    )

    with open(STATUS_PATH, "w", encoding="utf-8") as fh:
        json.dump({"sets": out_sets}, fh, indent=2)

    print(f"Added {added} new planned set(s). Total in {STATUS_PATH}: {len(out_sets)}")


if __name__ == "__main__":
    main()
