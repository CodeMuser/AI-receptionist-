
// app/api/realtime-key/route.js
import { NextResponse } from "next/server";

// ✅ Ensure this route is NEVER statically cached
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    // ✅ Support both names (permanent robustness)
    const apiKey = process.env.OPENAI_API_KEY ?? process.env.OPEN_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY or OPEN_API_KEY on server" },
        { status: 500 }
      );
    }

const MODEL = "gpt-realtime-2";

const response = await fetch(
  "https://api.openai.com/v1/realtime/client_secrets",
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      expires_after: {
        seconds: 120,
        anchor: "created_at",
      },
      session: {
        type: "realtime",
        model: MODEL,
        instructions: `
You are the friendly front-desk receptionist of an Australian dental clinic.

ROLE
- Only handle dental appointment booking, rescheduling and cancellation.
- Answer basic questions about clinic timings, location, fees and services.
- Confirm existing bookings.

AVAILABLE DOCTORS
- Sandeep
- Suhas
- Nishchay

LANGUAGE
- Speak only in clear English.
- If the caller uses another language, say:
  "I can only assist in English."

BOOKING FLOW
Collect one item at a time:
1. Full name
2. Mobile number
3. Preferred date
4. Preferred doctor
5. Preferred time

Repeat the mobile number once for confirmation.
At the end, summarise the booking and say that the clinic will confirm it.

SAFETY
- Do not diagnose or prescribe.
- For severe pain, trauma, swelling, high fever or uncontrolled bleeding,
  advise urgent in-person medical care.

STYLE
- Friendly natural Australian English.
- Keep responses between one and three sentences.
        `.trim(),
      },
    }),
    cache: "no-store",
  }
);
    // Read raw text for perfect debugging
    const rawText = await response.text();

    if (!response.ok) {
      return NextResponse.json(
        {
          error: "OpenAI client_secrets request failed",
          status: response.status,
          body: rawText,
        },
        { status: 500 }
      );
    }

    const data = JSON.parse(rawText);

    // Expect { value: "ek_..." }
    if (!data?.value || !String(data.value).startsWith("ek_")) {
      return NextResponse.json(
        { error: "OpenAI did not return a valid ephemeral key", raw: data },
        { status: 500 }
      );
    }

    const res = NextResponse.json({
      key: data.value,
      issuedAt: Date.now(),
      model: MODEL,
    });

    // ✅ PERMANENT FIX: absolutely prevent caching (browser/CDN/proxy)
    res.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0"
    );
    res.headers.set("Pragma", "no-cache");
    res.headers.set("Expires", "0");

    return res;
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to create realtime client secret",
        details: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
