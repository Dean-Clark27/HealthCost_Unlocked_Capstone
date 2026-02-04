import json, argparse, sys, pathlib

def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def find_mapping(container):
    """
    Returns (mapping_dict, container, mapping_key) where:
      - mapping_dict is the dict of code->description to modify
      - container is the outer JSON object to write back
      - mapping_key is None if mapping is the container itself, else the key ('descriptions'/'summaries'/etc)
    """
    if isinstance(container, dict):
        # flat map? (all string values)
        if container and all(isinstance(v, str) for v in container.values()):
            return container, container, None
        # common nested keys
        for k in ("descriptions", "codes", "data", "summaries"):
            if k in container and isinstance(container[k], dict):
                inner = container[k]
                if inner and all(isinstance(v, str) for v in inner.values()):
                    return inner, container, k
                if not inner:  # empty dict is fine
                    return inner, container, k
    raise SystemExit(
        "Unsupported JSON structure for codes.json. Expected a flat map or a dict containing "
        "'descriptions'/'codes'/'data'/'summaries' as a dict of code->string."
    )

def load_updates(path):
    data = load_json(path)
    # Accept either flat map or {"updated_descriptions": {...}}
    if isinstance(data, dict) and all(isinstance(v, str) for v in data.values()):
        return data
    for k in ("updated_descriptions", "descriptions", "data", "summaries"):
        inner = data.get(k)
        if isinstance(inner, dict) and (not inner or all(isinstance(v, str) for v in inner.values())):
            return inner
    raise SystemExit("Unsupported JSON structure for updated_descriptions_shortened.json.")

def main():
    ap = argparse.ArgumentParser(description="Replace select code descriptions in codes.json.")
    ap.add_argument("--codes", default="codes.json", help="Path to current codes JSON (default: codes.json)")
    ap.add_argument("--updates", default="updated_descriptions_shortened.json",
                    help="Path to updated descriptions JSON (default: updated_descriptions_shortened.json)")
    ap.add_argument("--out", default="codes_merged.json",
                    help="Output path (default: codes_merged.json). Use --inplace to overwrite codes.json")
    ap.add_argument("--inplace", action="store_true", help="Overwrite the input codes.json in place")
    args = ap.parse_args()

    codes_container = load_json(args.codes)
    codes_map, container, key = find_mapping(codes_container)
    updates_map = load_updates(args.updates)

    # Build case-insensitive index from existing codes to preserve original key casing
    idx = {str(k).strip().upper(): k for k in codes_map.keys()}

    replaced = 0
    missing = []
    for raw_code, new_desc in updates_map.items():
        code_key = str(raw_code).strip().upper()
        if code_key in idx:
            original_key = idx[code_key]
            codes_map[original_key] = new_desc
            replaced += 1
        else:
            missing.append(raw_code)

    # Write out
    out_path = args.codes if args.inplace else args.out
    pathlib.Path(out_path).write_text(
        json.dumps(codes_container, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )

    print(f"Replaced {replaced} descriptions.")
    if missing:
        print(f"WARNING: {len(missing)} codes from updates not found in codes.json: {missing[:10]}{' ...' if len(missing)>10 else ''}")
    print(f"Wrote {out_path}")

if __name__ == "__main__":
    main()
