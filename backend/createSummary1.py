import os, csv, json, time
import openai

# ---------- CONFIG ----------
OPENAI_ENV_VAR = "OPENAI_API_KEY_LEHIGH"
MODEL = "gpt-5-mini"

BILLING_CODES_CSV = "billingcodes17.csv"   # columns: Code, Frequency, Rank
CODES_MASTER_CSV  = "codes.csv"            # columns: HCPCS, DESCRIPTION

OUT_SUMMARIES_JSON = "summaries.json"              # { "CODE": "summary" }
OUT_UPDATED_DESC_JSON = "updated_descriptions.json" # { "CODE": "updated_description" }

# ---------- INIT ----------
#api_key = os.getenv("OPENAI_API_KEY_LEHIGH")
#print(api_key)
#if not api_key:
#    raise SystemExit(f"Missing {OPENAI_ENV_VAR} environment variable")
#openai.api_key = api_key

openai.api_key = os.getenv(OPENAI_ENV_VAR)

# ---------- LOAD INPUTS ----------
def load_master_descriptions(path: str) -> dict[str, str]:
    """Return {CODE: DESCRIPTION} from codes.csv (HCPCS, DESCRIPTION)."""
    mapping: dict[str, str] = {}
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            code = (row.get("HCPCS") or "").strip().upper()
            desc = (row.get("DESCRIPTION") or "").strip()
            if code:
                mapping[code] = desc
    return mapping

def load_top50(path: str) -> list[str]:
    """Return list of CODEs for ranks 1..50 from billingcodes17.csv."""
    codes: list[str] = []
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            try:
                rank = int((row.get("Rank") or "").strip())
            except ValueError:
                continue
            if 1 <= rank <= 50:
                code = (row.get("Code") or "").strip().upper()
                if code:
                    codes.append(code)
    # De-dup while preserving order (if any duplicates by accident)
    seen = set()
    unique_codes = []
    for c in codes:
        if c not in seen:
            unique_codes.append(c); seen.add(c)
    return unique_codes

master_desc = load_master_descriptions(CODES_MASTER_CSV)
top_codes = load_top50(BILLING_CODES_CSV)

if not top_codes:
    raise SystemExit("No codes found with Rank 1..50 in billingcodes17.csv")

print(f"Loaded {len(master_desc)} master descriptions")
print(f"Preparing {len(top_codes)} top-ranked codes: {top_codes[:5]}{' ...' if len(top_codes)>5 else ''}")

# ---------- PROMPT TEMPLATES ----------
SYSTEM_PROMPT = (
    "You are a medical-billing explainer for patients. "
    "Return ONLY valid JSON; no preface or commentary."
)

USER_TEMPLATE = """\
Task:
Given a medical billing procedure code and its 'medium-length' description, produce two fields:

1) "summary": A clear, patient-friendly explanation in 1–3 sentences.
   - No billing jargon if avoidable.
   - Expand or clarify abbreviations.
   - Do NOT include the code string and do NOT repeat the original description verbatim.

2) "updated_description": A rewrite of the given medium-length description that is easier to read.
   - Keep roughly the same length (not much longer).
   - Make it less abbreviated and more understandable.
   - Preserve the same meaning and do NOT include the code string.

Return ONLY a JSON object with the exact keys:
{{
  "summary": "...",
  "updated_description": "..."
}}

INPUT
code: {code}
medium_description: {desc}
"""

# ---------- CALL MODEL ----------
def ask_model(code: str, desc: str) -> dict:
    """Return dict with keys 'summary' and 'updated_description'."""
    # Guard against empty descriptions
    if not desc:
        return {
            "summary": "No official description available for this code.",
            "updated_description": "No description found to rewrite."
        }

    # Using JSON response mode to guarantee valid JSON
    resp = openai.chat.completions.create(
        model=MODEL,
        #temperature=0.2,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": USER_TEMPLATE.format(code=code, desc=desc)}
        ],
    )
    content = resp.choices[0].message.content.strip()
    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        # Fallback: if model returned something unexpected
        data = {"summary": content, "updated_description": desc}
    # Normalize keys
    return {
        "summary": (data.get("summary") or "").strip(),
        "updated_description": (data.get("updated_description") or "").strip() or desc,
    }

# ---------- MAIN LOOP ----------
summaries: dict[str, str] = {}
updated_descs: dict[str, str] = {}

total = len(top_codes)
for i, code in enumerate(top_codes, start=1):
    md = master_desc.get(code, "")
    if not md:
        print(f"[{i}/{total}] {code}: WARNING - not found in codes.csv; skipping")
        continue

    # Simple retry once on transient errors
    try:
        result = ask_model(code, md)
    except Exception as e:
        print(f"[{i}/{total}] {code}: API error ({e}), retrying in 2s...")
        time.sleep(2)
        result = ask_model(code, md)

    summaries[code] = result["summary"]
    updated_descs[code] = result["updated_description"]

    print(f"[{i}/{total}] {code}: done")

# ---------- WRITE OUTPUTS ----------
with open(OUT_SUMMARIES_JSON, "w", encoding="utf-8") as f:
    json.dump(summaries, f, ensure_ascii=False, indent=2)

with open(OUT_UPDATED_DESC_JSON, "w", encoding="utf-8") as f:
    json.dump(updated_descs, f, ensure_ascii=False, indent=2)

print(f"\nWrote {OUT_SUMMARIES_JSON} ({len(summaries)} items)")
print(f"Wrote {OUT_UPDATED_DESC_JSON} ({len(updated_descs)} items)")
