import { NextResponse } from "next/server"

export const runtime = "nodejs"          // force Node, just in case
export const dynamic = "force-dynamic"   // avoid any caching of env/response

export async function GET() {
  // quick sanity check you can open in the browser
  return NextResponse.json({
    ok: true,
    hasKey: Boolean(process.env.OPENAI_API_KEY),
    runtime: "nodejs",
  })
}

export async function POST() {
  try {
    const key = process.env.OPENAI_API_KEY
    if (!key) {
      return NextResponse.json({ error: "OPENAI_API_KEY is not set" }, { status: 500 })
    }

    // Call OpenAI via fetch (no SDK) to avoid any browser/edge detection issues
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-5-mini",
        messages: [{ role: "user", content: "Respond with a single random word, nothing else." }],
      }),
    })

    if (!r.ok) {
      const err = await r.text() // include OpenAI’s response for debugging
      return NextResponse.json({ error: `OpenAI HTTP ${r.status}: ${err}` }, { status: 500 })
    }

    const data = await r.json()
    const word = data?.choices?.[0]?.message?.content?.trim() || "test"
    return NextResponse.json({ word })
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message || err) }, { status: 500 })
  }
}
