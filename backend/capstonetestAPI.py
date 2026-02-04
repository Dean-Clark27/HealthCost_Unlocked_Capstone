# import openai
# import tesseract

# MODEL = "gpt-4o"
# prompt = "can you get openai's api to work with images"

# try:
#     response = openai.chat.completions.create(
#         model=MODEL,
#         messages=[{"role": "user", "content": prompt}]
#     )
#     text_response = response.choices[0].message.content.strip()
# except Exception as e:
#     print(f"API error: {e}")

# print(text_response)

import openai
import pytesseract
from PIL import Image
import json

# Set your OpenAI API key
openai.api_key = api_key


def extract_text_from_image(image_path):
    # Load the image
    img = Image.open(image_path)
    # Run OCR
    text = pytesseract.image_to_string(img)
    return text.strip()

def analyze_text_with_openai(text, model="gpt-4o"):
    prompt = f"Extract the meaning of the following OCR text and return in JSON format:\n\n{text}"
    
    response = openai.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": "You are a helpful assistant that outputs only JSON."},
            {"role": "user", "content": prompt}
        ]
    )
    
    return response.choices[0].message.content.strip()

# ---- Step 3: Combine pipeline ----
def process_image(image_path):
    # OCR
    extracted_text = extract_text_from_image(image_path)
    
    if not extracted_text:
        return json.dumps({"error": "No text detected in image"})
    
    # OpenAI processing
    json_output = analyze_text_with_openai(extracted_text)
    
    return json_output


# ---- Example usage ----
if __name__ == "__main__":
    image_path = "test_image.png"  # replace with your image file
    result = process_image(image_path)
    print(result)
