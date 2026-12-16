# AI Dental Receptionist — Realtime Voice Front Desk

<p align="center">
  <img alt="Next.js 14" src="https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black" />
  <img alt="OpenAI Realtime API" src="https://img.shields.io/badge/OpenAI-Realtime_API-412991?style=flat-square" />
  <img alt="Agents SDK" src="https://img.shields.io/badge/OpenAI-Agents_SDK-10A37F?style=flat-square" />
  <img alt="WebRTC" src="https://img.shields.io/badge/WebRTC-Voice_Streaming-2563EB?style=flat-square&logo=webrtc" />
</p>

**A browser-based, conversational AI receptionist designed for dental clinics.**

The application provides a natural, phone-call-style voice experience for patients to discuss appointments, ask routine clinic questions, and receive spoken assistance in friendly Australian English. Built with Next.js 14, the OpenAI Realtime API and the OpenAI Agents SDK, it streams audio through WebRTC for real-time interaction without requiring a traditional chat interface.

> [!IMPORTANT]
> This project is a **voice receptionist prototype**, not a live appointment management system. It collects booking, rescheduling and cancellation requests conversationally, but does not save appointments, check real-time availability, update a calendar or send confirmations. Any statement about clinic confirmation is part of the simulated conversation.

---

## Table of Contents

- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Conversation Workflow](#conversation-workflow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Available Scripts](#available-scripts)
- [Security, Privacy and Clinical Boundaries](#security-privacy-and-clinical-boundaries)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Current Limitations](#current-limitations)
- [Future Enhancements](#future-enhancements)

## Key Features

| Feature | Description |
| :--- | :--- |
| Realtime voice interaction | Natural speech input and spoken responses through WebRTC. |
| Appointment requests | Conversational collection of booking, rescheduling and cancellation details. |
| Guided data collection | Asks one question at a time rather than presenting a long form. |
| Confirmation read-back | Reads back the mobile number once and summarises the collected appointment details. |
| Clinic FAQs | Answers configured questions about clinic hours, location, fees and services. |
| Doctor selection | Restricts appointment requests to the configured doctors: Sandeep, Suhas and Nishchay. |
| Australian English | Friendly spoken responses in English, with an English-only language policy. |
| Clinical boundaries | Avoids diagnosis and prescribing, and directs urgent cases towards in-person care. |
| Secure credential exchange | Uses server-issued, short-lived client credentials instead of exposing the main API key. |

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| Web application | Next.js 14, React, JavaScript |
| AI model | OpenAI Realtime API (`gpt-realtime-2`, as configured in this project) |
| Agent orchestration | `@openai/agents` SDK |
| Audio transport | WebRTC |
| Turn detection | Server-side Voice Activity Detection (VAD) |
| Voice | `marin` |
| Server endpoint | Next.js Route Handler |
| Runtime | Node.js 18.17+ (project minimum; use a supported Node.js LTS for deployment) |

## System Architecture

```mermaid
flowchart LR
    P[Patient] <-->|Speech and audio| B[Browser voice interface]
    B -->|GET /api/realtime-key| S[Next.js server]
    S -->|Server-side API key| C[OpenAI client secrets endpoint]
    C -->|Short-lived client secret| S
    S -->|Temporary credential| B
    B <-->|WebRTC audio session| R[OpenAI Realtime API]
    R --- A[Receptionist instructions and VAD]
```

### How It Works

1. The patient clicks **Connect** in the browser.
2. The frontend requests a temporary client secret from `GET /api/realtime-key`.
3. The Next.js server authenticates to OpenAI and calls `/v1/realtime/client_secrets`.
4. The browser receives a short-lived credential, configured to expire after 120 seconds, and requests microphone access.
5. The frontend creates a `RealtimeSession` using the Agents SDK and establishes a WebRTC connection.
6. The model receives speech and generates spoken responses. Server VAD detects conversational pauses, with a configured silence duration of 800 ms.
7. The patient can click **Disconnect** to end the interaction.

The main OpenAI API key remains on the server. The temporary credential's expiry concerns its use for authentication; it is not a claim that an established conversation automatically ends after two minutes.

## Conversation Workflow

```mermaid
flowchart TD
    A[Connect and greet patient] --> B{Patient request}
    B -->|New appointment| C[Collect full name]
    C --> D[Collect mobile number]
    D --> E[Read back number for confirmation]
    E --> F[Collect preferred date]
    F --> G[Collect preferred time]
    G --> H[Select configured doctor]
    H --> I[Read back appointment summary]
    I --> J[Request collected in conversation only]
    B -->|Reschedule or cancel| K[Collect relevant request details]
    K --> J
    B -->|Clinic question| L[Answer configured clinic information]
    B -->|Urgent symptoms| M[Direct patient towards in-person care]
    B -->|Other language| N[Explain English-only support]
```

### Example Conversation

*Illustrative dialogue; the request is not persisted or confirmed by a clinic.*

| Speaker | Dialogue |
| :--- | :--- |
| AI Receptionist | Hello! Thanks for contacting our dental clinic. How can I help you today? |
| Patient | I'd like to book a dental appointment. |
| AI Receptionist | Of course. May I have your full name, please? |
| Patient | Alex Taylor. |
| AI Receptionist | Thanks, Alex. What's the best mobile number to contact you on? |
| Patient | 04XX XXX XXX. |
| AI Receptionist | Just to confirm, that's 04XX XXX XXX. Is that correct? |
| Patient | Yes. |
| AI Receptionist | Great! Which date would you prefer? |

The receptionist then collects the preferred time and doctor and reads back a summary. The prototype does not create an appointment record.

## Project Structure

```text
.
├── app/
│   ├── api/
│   │   └── realtime-key/
│   │       └── route.js          # Server-side client secret generation
│   ├── layout.js                 # Root layout and metadata
│   └── page.jsx                  # Voice interface and agent configuration
├── export-project.js             # Source-code export utility
├── next.config.mjs               # Next.js configuration
├── package.json                  # Dependencies and scripts
└── .env.local                    # Local secrets (create locally; never commit)
```

## Getting Started

### Prerequisites

- Node.js 18.17 or later (a supported LTS release is recommended).
- npm.
- An OpenAI API key with access to the configured Realtime model and API billing where required.
- A microphone-enabled browser, such as Chrome or Edge.

### 1. Install Dependencies

Open a terminal in the repository root and run:

```bash
npm install
```

### 2. Configure Environment Variables

Create a file named `.env.local` in the project root:

```env
OPENAI_API_KEY=your_openai_api_key
```

The project also accepts `OPEN_API_KEY` as a fallback variable name. Prefer `OPENAI_API_KEY`.

> [!WARNING]
> Never commit `.env.local` or real credentials to GitHub. Do not add a `NEXT_PUBLIC_` prefix to the API key.

### 3. Start the Development Server

```bash
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 4. Start a Voice Session

1. Click **Connect**.
2. Allow microphone access when prompted.
3. Speak naturally in English.
4. Pause for approximately one second after speaking to allow turn detection.
5. Listen to the spoken response and continue the conversation.
6. Click **Disconnect** when finished.

## Configuration

The receptionist behaviour can be customised through the following settings.

| Setting | Location | Current Configuration |
| :--- | :--- | :--- |
| Agent instructions | [`app/page.jsx`](app/page.jsx), `ENGLISH_ONLY_INSTRUCTIONS`; and [`route.js`](app/api/realtime-key/route.js), `instructions` | Dental receptionist role, clinic information, booking flow and English-only support |
| AI model | `MODEL` constant in both files | `gpt-realtime-2` |
| Voice | `output.voice` in `app/page.jsx` | `marin` |
| Turn detection | `turnDetection.silenceDurationMs` in `app/page.jsx` | `800` ms |
| Client secret expiry | `expires_after.seconds` in `app/api/realtime-key/route.js` | `120` seconds |
| Doctor list | Receptionist instructions in both files | Sandeep, Suhas, Nishchay |

The instructions in `page.jsx` are applied when the session connects. Keep the frontend and server prompts and model settings consistent. Model availability depends on the API account and should be checked before deployment.

### Client Secret Endpoint

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/realtime-key` | Requests a short-lived OpenAI client secret for a browser voice session. |

The route uses the server-side API key to contact OpenAI. It must never return the main API key. Before exposing the route publicly, add access controls and rate limits to prevent unauthorised session creation and unexpected API charges.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the development server. |
| `npm run build` | Generate a production build. |
| `npm start` | Run the production build. |
| `npm run lint` | Run the configured Next.js ESLint checks. |
| `node export-project.js` | Export source files without comments or lockfiles into `project-code-export.txt`. |

Review generated source exports for credentials or private information before sharing them.

## Security, Privacy and Clinical Boundaries

### Implemented Design

- Long-lived OpenAI credentials are kept server-side.
- Browser sessions use short-lived client credentials.
- The agent is instructed to avoid medical diagnosis and prescribing.
- The assistant is instructed to refer urgent symptoms, including severe pain, swelling, trauma, bleeding and high fever, to in-person care.
- Non-English requests receive the response: *“I can only assist in English.”*

### Before Real Clinic Use

- Use HTTPS and protect the client secret endpoint with authentication or appropriate abuse controls, rate limits and spending limits.
- Provide clear patient notices and consent flows for microphone use and AI processing. Audio and conversation details are transmitted to OpenAI; this is not an offline application.
- Verify applicable healthcare privacy obligations, provider data handling and retention settings before processing real patient information.
- Treat conversational safety instructions as behavioural guidance, not a guaranteed clinical safety mechanism. Validate escalation pathways and provide a human handoff for urgent or uncertain cases.
- Avoid misleading appointment confirmations. Confirm bookings only after a successful scheduling-system operation.

## Deployment

Create and run a production build:

```bash
npm run build
npm start
```

The application can be deployed to a Next.js-compatible hosting platform, such as Vercel.

Set `OPENAI_API_KEY` using the hosting provider's server-side environment variable settings. Serve the application over **HTTPS** so browser microphone permissions are available. Localhost is suitable for local development.

A successful production build alone does not make this prototype ready to process real patient data. Complete the security, privacy and scheduling integrations first.

## Troubleshooting

| Issue | Possible Cause / Solution |
| :--- | :--- |
| `Missing OPENAI_API_KEY` | Check `.env.local` and restart the development server after editing it. |
| `OpenAI client_secrets request failed` | Check the API key, model access, billing status and the returned error details. |
| Microphone permission denied | Check browser site permissions and use localhost or HTTPS. |
| Assistant does not reply | Pause for about one second after speaking; check the microphone, audio output and session status. |
| No spoken audio | Check the audio player, browser autoplay restrictions, output device and system volume. |
| Connection fails | Check internet connectivity, temporary credential expiry and the browser console. Reconnect to obtain a fresh credential. |

## Current Limitations

| Capability | Status |
| :--- | :--- |
| Browser-based voice conversation | Implemented in the described prototype |
| Appointment detail collection | Conversational only |
| Persistent appointment records | Not implemented |
| Live doctor availability and slot validation | Not implemented |
| Actual rescheduling and cancellation | Not implemented |
| Calendar integration | Not implemented |
| SMS or email confirmations | Not implemented |
| Telephone / PSTN integration | Not implemented |
| Medical diagnosis or prescriptions | Out of scope |

## Future Enhancements

The following are proposed extensions, not currently implemented features:

- Appointment scheduling backend with persistent patient and booking records.
- Doctor availability, slot validation and double-booking prevention.
- Realtime agent tools for actual booking, rescheduling and cancellation.
- Integration with dental practice management systems and calendars.
- SMS, email or WhatsApp confirmations and reminders.
- Receptionist dashboard with appointment requests and human handoff.
- Telephony integration for inbound clinic phone calls.
- Production-grade access controls, audit logging and privacy safeguards.
- Automated evaluation of conversation quality, data collection and escalation behaviour.

---

<p align="center">
  <strong>AI-powered voice interaction for a more accessible dental front desk.</strong>
  <br />
  Built with Next.js, OpenAI Realtime API and WebRTC.
</p>
