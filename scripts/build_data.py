#!/usr/bin/env python3
"""Multi-kit LDraw builder: scans data/kits/*/ and generates:
  - web/kits.json             (lightweight catalog index)
  - web/kits/<kit-id>.json    (full 3D steps & inventory per kit)
"""

import csv
import glob
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KITS_DIR = os.path.join(ROOT, "data", "kits")
OUT_CATALOG = os.path.join(ROOT, "web", "kits.json")
OUT_KITS_DIR = os.path.join(ROOT, "web", "kits")

# Standard LDraw color palette
LDRAW_COLORS = {
    0:   {"name": "Black",            "hex": "#1B2A34", "alpha": 1.0},
    1:   {"name": "Blue",             "hex": "#0055BF", "alpha": 1.0},
    2:   {"name": "Green",            "hex": "#237841", "alpha": 1.0},
    4:   {"name": "Red",              "hex": "#C91A09", "alpha": 1.0},
    14:  {"name": "Yellow",           "hex": "#F5CD2F", "alpha": 1.0},
    15:  {"name": "White",            "hex": "#F4F6F8", "alpha": 1.0},
    19:  {"name": "Tan",              "hex": "#D9BB7B", "alpha": 1.0},
    25:  {"name": "Orange",           "hex": "#FE8A18", "alpha": 1.0},
    27:  {"name": "Lime",             "hex": "#BBE90B", "alpha": 1.0},
    36:  {"name": "Trans Red",        "hex": "#D62828", "alpha": 0.65},
    40:  {"name": "Trans Black",      "hex": "#4B5563", "alpha": 0.65},
    41:  {"name": "Trans Light Blue", "hex": "#56B4E9", "alpha": 0.65},
    47:  {"name": "Trans Clear",      "hex": "#E2F1F8", "alpha": 0.55},
    71:  {"name": "Light Grey",       "hex": "#A0A5A9", "alpha": 1.0},
    72:  {"name": "Dark Grey",        "hex": "#6C6E68", "alpha": 1.0},
    179: {"name": "Silver",           "hex": "#C8CCD0", "alpha": 1.0},
    321: {"name": "Dark Azure",       "hex": "#078BC9", "alpha": 1.0},
}

MODEL_EMOJIS = {
    "Muscle Car": "🏎️", "Mech": "🤖", "Dune Buggy": "🏜️", "Snowmobile": "🛷",
    "Air Jet": "✈️", "Hot Rod": "🔥", "Formula Racer": "🏁", "Hybrid SUV": "🚙",
    "Pickup": "🛻", "Spaceship": "🚀", "Grille Pickup": "🚚", "Cab-over Truck": "🚛",
    "Sports Car": "🚗", "SUV": "🚘", "Jet Truck": "💨", "Endurance Racer": "🏆",
    "Tugboat": "🚢", "Wing Plane": "🛩️",
}

def load_inventory(csv_path):
    if not os.path.exists(csv_path):
        return {}
    inv = {}
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        model_cols = [
            c for c in (reader.fieldnames or [])
            if c not in ("Reference ID", "Colour", "Part", "Regular stock", "Max used")
        ]
        for col in model_cols:
            inv[col] = []
        for row in reader:
            part_name = (row.get("Part") or "").strip()
            if not part_name or part_name.lower() == "unused":
                continue
            ref_id = (row.get("Reference ID") or "").strip().lower()
            colour = (row.get("Colour") or "").strip()
            for col in model_cols:
                try:
                    qty = int((row.get(col) or "0").strip())
                except ValueError:
                    qty = 0
                if qty > 0:
                    inv[col].append({
                        "id": ref_id,
                        "colour": colour,
                        "name": re.sub(r"\s+", " ", part_name),
                        "qty": qty,
                    })
    return inv

def parse_ldr(path):
    filename = os.path.basename(path)
    num_match = re.match(r"^(\d+)\s+(.+)\.ldr$", filename)
    model_num = int(num_match.group(1)) if num_match else 0
    model_name = num_match.group(2) if num_match else os.path.splitext(filename)[0]

    steps, current_parts = [], []
    current_section, current_label, total_parts = "Build", "", 0

    with open(path, "r", encoding="utf-8", errors="replace") as fh:
        for raw in fh:
            line = raw.strip()
            if not line:
                continue
            if line.startswith("0 //"):
                m = re.match(r"^0\s*//\s*(\d+)\s*(.*)$", line)
                if m:
                    current_label = m.group(1)
                    if m.group(2).strip():
                        current_section = m.group(2).strip()
            elif line.startswith("1 "):
                toks = line.split()
                if len(toks) < 15:
                    continue
                color = int(toks[1])
                nums = [float(x) for x in toks[2:14]]
                part_id = toks[14].lower().replace(".dat", "")
                current_parts.append({
                    "part": part_id,
                    "color": color,
                    "pos": [nums[0], nums[1], nums[2]],
                    "rot": nums[3:12],
                })
                total_parts += 1
            elif line.upper().startswith("0 STEP"):
                if current_parts:
                    steps.append({
                        "step": len(steps) + 1,
                        "label": current_label or str(len(steps) + 1),
                        "section": current_section,
                        "parts": current_parts,
                    })
                    current_parts = []

    if current_parts:
        steps.append({
            "step": len(steps) + 1,
            "label": current_label or str(len(steps) + 1),
            "section": current_section,
            "parts": current_parts,
        })

    sections, seen = [], set()
    for s in steps:
        if s["section"] not in seen:
            seen.add(s["section"])
            sections.append({"name": s["section"], "startStep": s["step"]})

    return {
        "id": re.sub(r"[^a-z0-9]+", "-", model_name.lower()).strip("-"),
        "number": model_num,
        "name": model_name,
        "emoji": MODEL_EMOJIS.get(model_name, "🧱"),
        "file": filename,
        "totalParts": total_parts,
        "totalSteps": len(steps),
        "sections": sections,
        "steps": steps,
    }

def build_kit(kit_dir):
    meta_path = os.path.join(kit_dir, "kit.json")
    kit_id = os.path.basename(kit_dir)
    meta = {
        "id": kit_id,
        "modelNumber": kit_id,
        "name": kit_id.replace("-", " ").title(),
        "emoji": "🧱",
        "accentColor": "#0099ff",
        "description": "",
    }
    if os.path.exists(meta_path):
        with open(meta_path, "r", encoding="utf-8") as fh:
            meta.update(json.load(fh))

    models_dir = os.path.join(kit_dir, "Models")
    csv_path = os.path.join(kit_dir, "Parts by model.csv")
    inventory = load_inventory(csv_path)

    models = []
    for path in sorted(glob.glob(os.path.join(models_dir, "*.ldr"))):
        m = parse_ldr(path)
        m["inventory"] = inventory.get(m["name"], [])
        models.append(m)

    out_file = os.path.join(OUT_KITS_DIR, f"{meta['id']}.json")
    with open(out_file, "w", encoding="utf-8") as fh:
        json.dump({
            "kit": meta,
            "colors": LDRAW_COLORS,
            "models": models,
        }, fh, separators=(",", ":"))

    return {
        **meta,
        "modelCount": len(models),
        "dataUrl": f"kits/{meta['id']}.json",
    }

def main():
    os.makedirs(OUT_KITS_DIR, exist_ok=True)
    catalog_kits = []
    for entry in sorted(os.listdir(KITS_DIR)):
        kit_dir = os.path.join(KITS_DIR, entry)
        if os.path.isdir(kit_dir) and os.path.isdir(os.path.join(kit_dir, "Models")):
            info = build_kit(kit_dir)
            catalog_kits.append(info)
            print(f"Built kit {info['id']}: {info['modelCount']} models -> {info['dataUrl']}")

    with open(OUT_CATALOG, "w", encoding="utf-8") as fh:
        json.dump({"kits": catalog_kits}, fh, indent=2)
    print(f"Wrote catalog {OUT_CATALOG} with {len(catalog_kits)} kit(s).")

if __name__ == "__main__":
    main()
