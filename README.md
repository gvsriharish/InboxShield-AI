# InboxShield AI

> **Pause. Analyze. Respond with confidence.**

InboxShield AI helps students, job seekers, and everyday internet users evaluate suspicious recruiter messages, job offers, emails, and text messages. Paste a message to receive a structured, evidence-backed analysis that quotes warning signs verbatim, highlights potentially reassuring cues, explicitly names what cannot be verified from text alone, and recommends safe next steps.

Built as a focused MVP for **Larpathon** (6-hour online AI hackathon).

---

## Features

- **Live AI Message Analyzer**: Paste any email, recruiter outreach, job offer, SMS/chat, or general text (10–8,000 characters), choose a message category, and analyze it via the server-side Gemini API.
- **Structured, Validated Output**: Every response is constrained with JSON Schema and runtime-validated on both the server and client before rendering.
- **Evidence vs. Uncertainty**: Separates verbatim warning-sign excerpts, potentially reassuring signals, and facts that cannot be established from pasted text alone.
- **Heuristic Risk Score (0–100)**: Displayed with an accessible icon + text label and clear caveat that it represents qualitative text-based indicators—not a statistical probability of fraud.
- **Illustrative Demo Examples**: Three selectable examples (structured recruiter outreach, urgent upfront-fee offer, and sparse ambiguous outreach) populate the editor and run live through Gemini—no hardcoded results.
- **Copy Controls**: One-click copy for both the full plain-text analysis report and the optional cautious reply.
- **Privacy-First by Default**: Submitted messages are not stored by this application, not logged in full, and sent with `store: false` on Gemini Interactions API requests.

---

## Architecture

```text
Browser (React 19 + TypeScript + Tailwind CSS v4)
  ├── Header / Hero / AnalyzerWorkspace / AnalysisResults / ProductInfo / Footer
  └── POST /api/analyze  { message, category }
           │
           ▼
Express Server (server.ts)
  ├── Security headers (nosniff, Referrer-Policy) + 64 KB JSON body limit
  ├── In-memory per-IP rate limiter (20 requests / minute)
  ├── Input validation (category allowlist, length bounds)
  ├── Prompt-injection boundary (<untrusted_message> tag neutralization)
  ├── Google GenAI SDK (@google/genai) -> ai.interactions.create(..., store: false)
  └── Strict runtime schema validation (src/shared/types.ts)
```

### AI Model & API

- **SDK**: `@google/genai` (`^2.4.0`) using the Interactions API (`ai.interactions.create`).
- **Default Model**: `gemini-helium` (configurable via the `GEMINI_MODEL` environment variable).
- **Structured Output**: Uses `response_format: { type: "text", mime_type: "application/json", schema }` with `thinking_level: "low"` and `store: false`.
- **Prompt Injection Defense**: All user-submitted text is stripped of literal `<untrusted_message>` / `</untrusted_message>` delimiter tags, wrapped inside `<untrusted_message>...</untrusted_message>`, and analyzed under a system instruction that treats embedded commands as untrusted data.

---

## Environment Variables

Copy `.env.example` to `.env` for local runs (never commit `.env` or real keys):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes | — | Server-side Gemini API key. Never prefixed with `VITE_` and never bundled into client code. |
| `GEMINI_MODEL` | No | `gemini-helium` | Configurable Gemini model ID used by `server.ts`. |
| `APP_URL` | No | — | Hosted application URL (injected automatically in AI Studio Build). |
| `PORT` | No | `3000` | HTTP port bound by Express. |

---

## Running Locally

```bash
npm install
cp .env.example .env   # Add your GEMINI_API_KEY
npm run dev            # Runs Express + Vite middleware at http://localhost:3000
```

### Production Build & Start

```bash
npm run build          # Builds client assets to dist/
NODE_ENV=production npm start
```

### Type Check

```bash
npm run lint           # Runs tsc --noEmit
```

---

## Project Structure

```text
├── .env.example                  # Placeholder environment variable template
├── index.html                    # Entry HTML with fonts and synced metadata
├── metadata.json                 # App title, description, server-side Gemini capability
├── package.json                  # Scripts (dev, build, start, lint) and dependencies
├── server.ts                     # Express backend, Gemini API route, validation, Vite middleware
├── src/
│   ├── App.tsx                   # App state, abortable API requests, keyboard shortcut
│   ├── index.css                 # Tailwind v4 setup, theme fonts, focus and reduced-motion rules
│   ├── main.tsx                  # React root mount
│   ├── shared/
│   │   └── types.ts              # Shared types, categories, sample messages, runtime validator
│   └── components/
│       ├── Header.tsx            # 3-zone top navigation bar with responsive mobile menu
│       ├── Hero.tsx              # Landing hero, value proposition, CTAs, privacy notice
│       ├── AnalyzerWorkspace.tsx # Category selector, textarea, counter, samples, states
│       ├── AnalysisResults.tsx   # Risk meter, warning signs, unknowns, actions, copy buttons
│       ├── ProductInfo.tsx       # "How it works" and "Limitations & responsible use"
│       └── Footer.tsx            # Minimal footer
```

---

## Security & Privacy Safeguards

- `GEMINI_API_KEY` is read strictly on the server via `process.env.GEMINI_API_KEY` and never sent to the browser.
- Gemini Interactions API calls pass `store: false` so submitted text is not retained server-side.
- The server logs only non-content operational metadata (category, character count, assessment label, duration, status code)—never full message text.
- User-submitted messages and model outputs are rendered exclusively as React text nodes (no `dangerouslySetInnerHTML`, no auto-linked URLs).
- Submitted URLs are never visited and attachments are never downloaded.
- Request bodies are capped at 64 KB, messages at 8,000 characters, and requests are rate-limited per IP (20/minute).

---

## Limitations

- Text analysis alone **cannot prove fraud or legitimacy**.
- The app does **not** verify sender identities, email authentication headers (SPF/DKIM/DMARC), domain reputation, live websites, or attachments.
- Poor grammar, unfamiliar companies, or brief writing do not automatically imply a scam, and polished language does not prove authenticity.
- The 0–100 risk score is a qualitative heuristic indicator, not a statistically calibrated probability.
- Do not paste passwords, one-time passcodes, banking credentials, or government IDs into the analyzer.

---

## Devpost Technical Write-Up (Ready to Adapt)

**Inspiration**  
Students and first-time job seekers frequently encounter high-pressure recruitment emails and texts promising remote work—often mixed in with genuine outreach from smaller teams. Existing spam filters either silently hide messages or show cryptic warnings without explaining *why*. We built **InboxShield AI** to give people a fast, transparent second opinion before they reply, click, or pay.

**What it does**  
Users paste any suspicious recruiter note, job offer, email, or SMS, select a category, and receive a structured report containing an overall assessment (`Potentially legitimate`, `Needs verification`, or `Suspicious`), a heuristic risk score (0–100), verbatim warning-sign excerpts with severity and reasoning, potentially reassuring cues, unknowns that text alone cannot verify, practical next steps, and an optional cautious reply.

**How we built it**  
InboxShield AI pairs a React 19 + TypeScript + Tailwind CSS frontend with a lightweight Express backend (`server.ts`). The server sanitizes delimiter boundaries to defend against prompt injection, calls the Google GenAI Interactions API (`ai.interactions.create`) with `gemini-helium`, `store: false`, and strict JSON Schema output, and validates the response against shared TypeScript runtime checks (`src/shared/types.ts`) before returning it to the UI.

**What we are proud of**  
Instead of inventing fake confidence or claiming external verification we did not perform, the prompt and UI separate direct quotes from inferences and unknowns—and every example message is analyzed live through Gemini.

**What's next**  
Optional email-header (SPF/DKIM/DMARC) parsing, safe read-only URL domain inspection using explicit server-side allowlists, and localized UI support for international students.

---

## 75-Second Demo Script

- **0:00–0:10 (Hook)**: "Students get dozens of cold recruiter messages every semester. Some are real—others ask for 'refundable laptop deposits' on Telegram. This is **InboxShield AI**: pause, analyze, respond with confidence."
- **0:10–0:22 (Landing & Privacy)**: Show the hero, note the privacy guarantee (messages are sent server-side to Gemini with `store: false`, never stored in a database, and API keys stay strictly on the server).
- **0:22–0:40 (Live Suspicious Example)**: Click **"Try an Example"** to load the urgent upfront-fee offer into the analyzer. Emphasize that no result is hardcoded. Click **Analyze Message**.
- **0:40–0:56 (Walk Through Results)**: Highlight the assessment label + icon, heuristic risk score caveat, **verbatim quoted warning signs** (upfront payment, Telegram shift, deadline pressure), **Cannot be verified from text alone**, practical next steps, and click **Copy reply**.
- **0:56–1:08 (Nuance with Ambiguous Example)**: Quickly load the **Sparse, ambiguous outreach** example and run it (or contrast it) to show how InboxShield AI communicates uncertainty instead of guessing.
- **1:08–1:15 (Close)**: Scroll briefly past **Limitations**. "Built with React, TypeScript, Express, and Gemini's Interactions API with strict JSON Schema validation and prompt-injection boundaries."

---

## Pre-Submission Checklist

- [ ] `GEMINI_API_KEY` is configured in deployment secrets (not committed to git).
- [ ] `npm run build` and `npm run lint` succeed with zero errors.
- [ ] Verified empty input and >8,000-char input show clear inline errors.
- [ ] Verified all three illustrative examples call `POST /api/analyze` live and render structured results.
- [ ] Verified copy buttons work for both full analysis and suggested reply.
- [ ] Verified mobile viewport (no horizontal scroll, usable menu and buttons).
- [ ] Verified no API key strings exist in `src/` or built `dist/` assets.
- [ ] Repository pushed to GitHub (done separately by you) and deployed URL tested end to end.

---

## Testing Notes

See the assistant's final status summary for the exact checks executed in the current environment versus any live external checks that require a configured API key or manual browser verification.
