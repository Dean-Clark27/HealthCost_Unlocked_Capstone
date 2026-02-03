import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 30

const EXTRACTION_PROMPT = `You are reading an Explanation of Benefits (EOB). Extract ONLY the data inside the main claim table. Ignore headers, footers, notes/messages, and anything outside the table. Ignore fields that are not being asked for.

For each procedure code (CPT/HCPCS), extract the following fields:
- charge
- discount_amount
- allowed_amount
- deductible
- copay
- balance
- paid_at (percentage)

Notes:
'Allowed amount' may show up as 'covered by plan' or similar.
'Charge' may be 'Total charge' or similar.
'Balance' my be 'Remaining balance' or similar.
'Discount amount' may be 'amount saved' or similar.

Output STRICT JSON (no prose, no code fences). The JSON MUST be a single object whose property keys are the procedure codes (uppercase, no spaces). Each value MUST be an object with exactly these keys: charge, discount_amount, allowed_amount, deductible, copay, balance, paid_at.

If you are unsure about a value, return null for that field

Formatting rules:
- Money values are numbers in US dollars (e.g., 123.45). Remove $ and commas. If a cell is blank/NA, use null.
- Percentages: 'paid_at' is a number in percent with no % sign (e.g., 80 for 80%). If not shown on the document, return null; do not infer.
- If a procedure code appears multiple times (multiple rows), make the value an ARRAY of row objects with the same schema.
- Return ONLY JSON.

Example:
{
  "99213": {"charge": 180.0, "discount_amount": 60.0, "allowed_amount": 120.0, "deductible": 0.0, "copay": 20.0, "balance": 0.0, "paid_at": 80},
  "A0425": {"charge": 95.0, "discount_amount": null, "allowed_amount": 75.0, "deductible": 15.0, "copay": 0.0, "balance": 0.0, "paid_at": null}
}`

export async function POST(request: Request) {
  try {
    const { image } = await request.json()

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    const key = process.env.OPENAI_API_KEY
    if (!key) {
      return NextResponse.json({ error: "OPENAI_API_KEY is not set" }, { status: 500 })
    }

    console.log("[v0] Calling OpenAI vision API...")

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 25000) // 25 second timeout

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: "gpt-5-mini",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: EXTRACTION_PROMPT },
                { type: "image_url", image_url: { url: image } },
              ],
            },
          ],
          max_completion_tokens: 4000,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const err = await response.text()
        console.error("[v0] OpenAI API error:", err)
        return NextResponse.json({ error: `OpenAI HTTP ${response.status}: ${err}` }, { status: 500 })
      }

      const data = await response.json()
      const content = data?.choices?.[0]?.message?.content?.trim()

      if (!content) {
        console.error("[v0] No content in response. Full response:", JSON.stringify(data))
        return NextResponse.json({ error: "No content returned from OpenAI" }, { status: 500 })
      }

      console.log("[v0] Raw OpenAI response (length:", content.length, "):", content.substring(0, 500))
      console.log("[v0] Full raw response:", content)

      // Parse the JSON response
      let extractedData
      try {
        extractedData = JSON.parse(content)
      } catch (parseError: any) {
        console.error("[v0] Failed to parse JSON. Error:", parseError.message)
        console.error("[v0] Content that failed to parse:", content)
        console.error("[v0] First 200 chars:", content.substring(0, 200))
        return NextResponse.json(
          { error: `Failed to parse extracted data as JSON: ${parseError.message}` },
          { status: 500 },
        )
      }

      console.log("[v0] Successfully extracted data:", JSON.stringify(extractedData))
      return NextResponse.json({ extractedData })
    } catch (fetchError: any) {
      clearTimeout(timeoutId)
      if (fetchError.name === "AbortError") {
        console.error("[v0] Request timed out after 25 seconds")
        return NextResponse.json({ error: "Request timed out - EOB processing took too long" }, { status: 504 })
      }
      throw fetchError
    }
  } catch (err: any) {
    console.error("[v0] Error in extract-eob route:", err)
    return NextResponse.json({ error: String(err?.message || err) }, { status: 500 })
  }
}
