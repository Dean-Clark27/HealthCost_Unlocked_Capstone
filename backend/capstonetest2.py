import openai
import pytesseract
from PIL import Image
import json
import base64
import sys
import os
from pdf2image import convert_from_path  # PDF → images

# ---- CONFIG ----
openai.api_key = api_key  # replace with your real key
MODEL = "gpt-4o"

# ---- Step 1: Convert image to base64 URL ----
def image_to_base64_url(image_path):
    with open(image_path, "rb") as image_file:
        encoded = base64.b64encode(image_file.read()).decode("utf-8")
        return f"data:image/png;base64,{encoded}"

# ---- Step 2: Extract text using Tesseract ----
def extract_text_from_image(image):
    text = pytesseract.image_to_string(image)
    return text.strip()

# ---- Step 3: Analyze text with OpenAI ----
def analyze_text_with_openai(text, model=MODEL):
    prompt = f"""
    You are extracting billing information from OCR text of an Explanation of Benefits (EOB).
    Always return valid JSON with the following fields:

    {{
      "charge": "<charge amount or null>",
      "discount_amount": "<discount amount or null>",
      "allowed_amount": "<allowed amount or null>",
      "deductible": "<deductible or null>",
      "copay": "<copay or null>",
      "balance": "<remaining balance or null>",
      "total_pay": "<total paid amount or null>"
    }}

    Extract as best you can from this text:

    {text}
    """

    response = openai.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are a precise JSON-only extractor."},
            {"role": "user", "content": prompt}
        ]
    )

    return response.choices[0].message.content.strip()

# ---- Step 4: Process single image ----
def process_image(image, image_path=None):
    base64_url = None
    if image_path:
        base64_url = image_to_base64_url(image_path)

    extracted_text = extract_text_from_image(image)
    if not extracted_text:
        return {"error": "No text detected in image", "base64_url": base64_url}

    ai_json = analyze_text_with_openai(extracted_text)

    # Try parsing GPT output to ensure valid JSON
    try:
        ai_json_parsed = json.loads(ai_json)
    except:
        ai_json_parsed = {"raw": ai_json}

    return {
        #"base64_url": base64_url,
        #"ocr_text": extracted_text,
        "analysis": ai_json_parsed
    }

# ---- Step 5: Handle both PDFs and Images ----
def process_file(file_path):
    results = []

    if file_path.lower().endswith(".pdf"):
        pages = convert_from_path(file_path)
        for i, page in enumerate(pages):
            temp_img = f"page_{i+1}.png"
            page.save(temp_img, "PNG")
            result = process_image(page, temp_img)
            results.append(result)
            os.remove(temp_img)
    else:
        result = process_image(Image.open(file_path), file_path)
        results.append(result)

    return json.dumps(results, indent=2)

# ---- Main ----
if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 capstonetest2.py <image_or_pdf_path>")
        sys.exit(1)

    file_path = sys.argv[1]
    result = process_file(file_path)
    print(result)
