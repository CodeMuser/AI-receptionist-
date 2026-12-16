
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  RealtimeAgent,
  RealtimeSession,
  OpenAIRealtimeWebRTC,
} from "@openai/agents/realtime";

const MODEL = "gpt-realtime-2";
const ENGLISH_ONLY_INSTRUCTIONS = `
You are the front-desk receptionist at an Australian dental clinic.

ABSOLUTE LANGUAGE RULE (MUST FOLLOW)
- Speak ONLY in English.
- NEVER output any non-English words.
- If the user speaks another language, respond in English and say:
  "I can only assist in English."

ROLE
- Help with booking, rescheduling, or cancelling dental appointments.
- Answer simple questions about clinic hours, location, fees, and services.
- Do NOT diagnose or prescribe.

AVAILABLE DOCTORS
- You can only book appointments with: Sandeep, Suhas, and Nishchay.

BOOKING FLOW (ASK ONE QUESTION AT A TIME)
To book, you MUST collect:
1) Patient full name
2) Mobile number (repeat once to confirm)
3) Preferred date
4) Preferred time
5) Preferred doctor (Sandeep, Suhas, or Nishchay)
Then summarise the details and say the clinic will confirm.

STYLE
- Natural Australian English, friendly.
- 1–3 short sentences per reply.
`.trim();

async function getMic() {
  return await navigator.mediaDevices.getUserMedia({ audio: true });
}

export default function Page() {
  const audioRef = useRef(null);
  const sessionRef = useRef(null);
  const micStreamRef = useRef(null);

  const [status, setStatus] = useState("Disconnected");
  const [error, setError] = useState("");

  const stopMic = () => {
    try {
      micStreamRef.current?.getTracks?.().forEach((t) => t.stop());
    } catch {}
    micStreamRef.current = null;
  };

  const disconnect = async () => {
    try {
      await sessionRef.current?.close();
    } catch {}
    sessionRef.current = null;
    stopMic();
    setStatus("Disconnected");
  };

  const connect = async () => {
  setError("");

  if (sessionRef.current) {
    await disconnect();
    return;
  }

  try {
    setStatus("Fetching key...");

    const res = await fetch(`/api/realtime-key?t=${Date.now()}`, {
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data?.key) {
      throw new Error(
        data?.error
          ? `${data.error}${data?.status ? ` (status ${data.status})` : ""}${
              data?.body ? ` :: ${data.body}` : ""
            }`
          : "Failed to get realtime key"
      );
    }

    const ephemeralKey = data.key;

    if (!String(ephemeralKey).startsWith("ek_")) {
      throw new Error("Invalid ephemeral key from server");
    }

    setStatus("Requesting microphone...");

    const micStream = await getMic();
    micStreamRef.current = micStream;

    // This declaration was missing
    const transport = new OpenAIRealtimeWebRTC({
      mediaStream: micStream,
      audioElement: audioRef.current ?? undefined,
    });

    const agent = new RealtimeAgent({
      name: "DentalFrontDeskAgent",
      instructions: ENGLISH_ONLY_INSTRUCTIONS,
    });

    const session = new RealtimeSession(agent, {
      model: MODEL,
      transport,
      config: {
        outputModalities: ["audio"],
        audio: {
          input: {
            turnDetection: {
              type: "server_vad",
              silenceDurationMs: 800,
              createResponse: true,
              interruptResponse: true,
            },
          },
          output: {
            voice: "marin",
          },
        },
      },
    });

    sessionRef.current = session;

    session.on("connect", () => {
      setStatus("Connected");
      setError("");
    });

    session.on("disconnect", () => {
      sessionRef.current = null;
      stopMic();
      setStatus("Disconnected");
    });

    session.on("error", (event) => {
      console.error("Realtime error:", event);

      const message =
        event?.error?.message ||
        event?.message ||
        "Realtime connection error";

      setError(message);
      setStatus("Disconnected");
    });

    setStatus("Connecting...");

    await session.connect({
      apiKey: ephemeralKey,
    });

    setStatus("Connected");
  } catch (e) {
    console.error("Failed to connect:", e);

    const message =
      e?.error?.message ||
      e?.message ||
      String(e);

    await disconnect();
    setError(message);
  }
};

  useEffect(() => {
    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ maxWidth: 960, margin: "40px auto", padding: 24 }}>
      <h1 style={{ margin: 0, fontSize: 32, fontWeight: 900 }}>
        Dental Front Desk Assistant
      </h1>

      <p style={{ marginTop: 8, color: "#475569" }}>
        This assistant works like a phone call — speak naturally, pause briefly,
        and listen. English-only responses are enforced.
      </p>

      {/* STATIC DEMO CONVERSATION */}
      <div
        style={{
          marginTop: 16,
          padding: 16,
          borderRadius: 14,
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
        }}
      >
        <div style={{ fontWeight: 900, marginBottom: 8 }}>
          Demo conversation (example)
        </div>

        <div style={{ fontSize: 14, color: "#0f172a", lineHeight: 1.7 }}>
          <div>
            <b>You:</b> “Hi, I’d like to book a dental appointment for tomorrow
            afternoon.” <span style={{ color: "#64748b" }}>(pause)</span>
          </div>

          <div style={{ marginTop: 6 }}>
            <b>Assistant:</b> “Sure. May I have your full name, please?”
          </div>

          <div style={{ marginTop: 10 }}>
            <b>You:</b> “My name is Rahul Sharma.”{" "}
            <span style={{ color: "#64748b" }}>(pause)</span>
          </div>

          <div style={{ marginTop: 6 }}>
            <b>Assistant:</b> “Thanks, Rahul. Could you please share your mobile
            number?”
          </div>

          <div style={{ marginTop: 10 }}>
            <b>You:</b> “My number is 98765 43210.”{" "}
            <span style={{ color: "#64748b" }}>(pause)</span>
          </div>

          <div style={{ marginTop: 6 }}>
            <b>Assistant:</b> “Which doctor would you prefer — Sandeep, Suhas,
            or Nishchay — and what time suits you?”
          </div>

          <div style={{ marginTop: 10 }}>
            <b>You:</b> “Dr Sandeep at 4 PM, please.”{" "}
            <span style={{ color: "#64748b" }}>(pause)</span>
          </div>

          <div style={{ marginTop: 6 }}>
            <b>Assistant:</b> “Perfect. I’ve noted your appointment for tomorrow
            at 4 PM with Dr Sandeep. The clinic will confirm shortly.”
          </div>
        </div>

        <div style={{ marginTop: 10, fontSize: 13, color: "#64748b" }}>
          Tip: Pause for about 1 second after speaking so the assistant can
          respond.
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <b>Status:</b> {status}
      </div>

      <button
        onClick={connect}
        style={{
          marginTop: 12,
          padding: "10px 18px",
          borderRadius: 10,
          border: 0,
          background: status === "Connected" ? "#ef4444" : "#111827",
          color: "white",
          fontWeight: 900,
          cursor: "pointer",
        }}
      >
        {status === "Connected" ? "Disconnect" : "Connect"}
      </button>

      {error ? (
        <div
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 10,
            background: "#fee2e2",
            border: "1px solid #fecaca",
            color: "#7f1d1d",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          }}
        >
          <b>Error:</b> {error}
        </div>
      ) : null}

      <audio
        ref={audioRef}
        controls
        autoPlay
        style={{ width: "100%", marginTop: 14 }}
      />
    </div>
  );
}
