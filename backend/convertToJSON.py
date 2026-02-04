# save as tools/csv_to_json.py and run once
import csv, json, sys, pathlib

src = pathlib.Path("codes.csv")   # adjust if different
dst = pathlib.Path("codes.json")

m = {}
with src.open(newline='', encoding='utf-8') as f:
    r = csv.DictReader(f)
    for row in r:
        code = row["HCPCS"].strip().upper()
        desc = row["DESCRIPTION"].strip()
        m[code] = desc

dst.write_text(json.dumps(m, ensure_ascii=False, separators=(",",":")), encoding="utf-8")
print(f"Wrote {dst} with {len(m)} entries")
