import openai

openai.api_key = api_key

MODEL = "gpt-4o"
prompt = "This is an API test, respond with a random fact"

try:
    response = openai.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}]
    )
    text_response = response.choices[0].message.content.strip()
except Exception as e:
    print(f"API error: {e}")

print(text_response)
