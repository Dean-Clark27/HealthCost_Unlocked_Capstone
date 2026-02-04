# analyze_image_min.py
# Usage: set MODEL and IMG_PATH below, then:
#   python analyze_image_min.py
import os, base64, json
import openai  # pip install --upgrade openai

# --- EDIT THESE ---
MODEL = "gpt-5-mini"                 # put whatever you want here
IMG_PATH = r"images\eob2.png"        # full or relative path to a PNG
ENV_VAR = "OPENAI_API_KEY_LEHIGH"           # change if you use a different env var name
# ------------------

def to_data_url_png(path: str) -> str:
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("utf-8")
    return f"data:image/png;base64,{b64}"

def main():
    api_key = os.getenv(ENV_VAR)
    #if not api_key:
    #    raise SystemExit(f"Missing environment variable: {ENV_VAR}")
    openai.api_key = api_key

    data_url = to_data_url_png(IMG_PATH)

    #prompt = (
        #"The following image is an Explanation of Benifits document. Ignore all information that is outside of the data table. For each procedure code, identify the Charge, Discount amount, Covered by plan/allowed amount, deductible amount, co-pay, balance, and paid at percentage. ignore all other data"
        #"Return JSON with keys: code, charge, discount_amount, allowed_amount, deductible, copay, balance, paid_at"
        #"If you are not sure about a certain field, return null for its value."
        #"Example: {\"object\":\"stop sign\",\"color\":\"red\",\"confidence\":0.98}"
    #)

    prompt = (
        "You are reading an Explanation of Benefits (EOB). Extract ONLY the data inside the main claim table. "
        "Ignore headers, footers, notes/messages, and anything outside the table. Ignore fields that are not being asked for. \n\n"

        "For each procedure code (CPT/HCPCS), extract the following fields:\n"
        "- charge\n"
        "- discount_amount\n"
        "- allowed_amount\n"
        "- deductible\n"
        "- copay\n"
        "- balance\n"
        "- paid_at (percentage)\n\n"

        "Notes:\n"
        "'Allowed amount' may show up as 'covered by plan' or similar.\n"
        "'Charge' may be 'Total charge' or similar.\n"
        "'Balance' my be 'Remaining balance' or similar.\n"

        "Output STRICT JSON (no prose, no code fences). The JSON MUST be a single object whose property keys are the "
        "procedure codes (uppercase, no spaces). Each value MUST be an object with exactly these keys: "
        "charge, discount_amount, allowed_amount, deductible, copay, balance, paid_at.\n\n"

        "If you are unsure about a value, return null for that field\n"

        "Formatting rules:\n"
        "- Money values are numbers in US dollars (e.g., 123.45). Remove $ and commas. If a cell is blank/NA, use null.\n"
        "- Percentages: 'paid_at' is a number in percent with no % sign (e.g., 80 for 80). If not shown on the document, return null; do not infer.\n"
        "- If a procedure code appears multiple times (multiple rows), make the value an ARRAY of row objects with the same schema.\n"
        "- Return ONLY JSON.\n\n"

        "Example:\n"
        "{\n"
        "  \"99213\": {\"charge\": 180.0, \"discount_amount\": 60.0, \"allowed_amount\": 120.0, \"deductible\": 0.0, \"copay\": 20.0, \"balance\": 0.0, \"paid_at\": 80},\n"
        "  \"A0425\": {\"charge\": 95.0, \"discount_amount\": null, \"allowed_amount\": 75.0, \"deductible\": 15.0, \"copay\": 0.0, \"balance\": 0.0, \"paid_at\": null}\n"
        "}\n"
    )


    # Chat Completions supports image inputs via content blocks
    resp = openai.chat.completions.create(
        model=MODEL,
        #temperature=0.2,
        messages=[{
            "role": "user",
            "content": [
                {"type": "text", "text": prompt},
                {"type": "image_url", "image_url": {"url": data_url}},
            ],
        }],
    )

    text = resp.choices[0].message.content.strip()
    try:
        data = json.loads(text)
    except Exception:
        # If the model didn’t return perfect JSON, show raw text
        data = {"raw": text}

    print(json.dumps(data, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
