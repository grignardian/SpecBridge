# SpecBridge

**Turn unclear client project requests into clear, editable project briefs — with proof.**

Built by **Team Null Pointers** *(Jaypee Institute of Information Technology, Noida)* for **BriefReady — Project Brief Review** (Round 2: The Build).

---

## What Problem Does SpecBridge Solve?

Freelancers and small teams often receive short, messy project requests over email or chat, like:

> *"Build a modern e-commerce website quickly with login, payments and an admin dashboard."*

That single sentence leaves out critical decisions:
- What does **"modern"** mean?
- What deadline is **"quickly"**?
- Which **payment provider** should be used?
- Who will supply the **product photos, copy, and prices**?

If a developer silently guesses those answers, the client and builder end up expecting different things — causing rework, delays, and disputes. **SpecBridge** solves this *before* work starts by organizing the request, highlighting what is clear vs. unclear vs. missing, proving findings with the client's exact words, and preparing simple questions to ask next.

### Our Golden Rule

> **A guess is never shown as something the client asked for.**
> Every `Confirmed` and `Unclear` finding must quote the client's exact words from the pasted message. Anything that is not decided yet is clearly marked **`To be confirmed`**.

---

## How It Works

```mermaid
flowchart LR
    A["1. Paste Request"] --> B["2. Extract Details"]
    B --> C["3. Verify Exact Quotes"]
    C --> D["4. Flag Gaps & Vague Words"]
    D --> E["5. Ask Client Questions"]
    E --> F["6. Edit & Export Brief"]
```

1. **Paste a request** (or click one of 3 built-in sample scenarios).
2. **See the original message side-by-side** with color-coded findings:
   - **Confirmed** — Clearly stated by the client, backed by a verified quote.
   - **Unclear** — Mentioned using vague or subjective wording that still needs defining.
   - **Missing** — Important project decisions that were not mentioned at all.
3. **Trace the proof:** Click any finding card (or any highlighted phrase in the original message) to jump directly between the claim and the client's exact wording.
4. **Spot vague words & warnings:** A built-in rule engine highlights risky wording (`modern`, `quickly`, `ASAP`, `secure`, `scalable`, etc.), explains why it is vague, and suggests how to clarify it.
5. **Review & answer client questions:** Edit, add, remove, or copy prioritised questions (`High` / `Medium` / `Low`) — and record the client's replies directly in the app.
6. **Build, edit & export the brief:** Apply client answers into an editable 8-section project brief and deliverables checklist, then copy or download the result in one click.

---

## What We Built (Features)

| Feature | What It Does |
| --- | --- |
| **Input Workspace & Sample Presets** | Single paste-a-request box with 3 sample scenarios (*E-commerce website*, *Studio portfolio redesign*, *Clinic booking MVP*), character counter (`10–5,000` chars), validation, `Ctrl/⌘ + Enter` submit, and a privacy reminder. |
| **Split-View Proof Highlighter** | Keeps the client's original message visible beside the findings, with interactive quote highlighting and a toggle to show/hide all quotes. Responsive mobile view switcher included. |
| **Filterable Findings List** | Separate tabs for `All`, `Confirmed`, `Unclear`, and `Missing`, with category labels, exact quote blocks, and a `Needs manual check` warning if a quote does not match verbatim. |
| **Exact-Quote Verification (Backend)** | Normalizes case and whitespace to verify every quote against the original message. Unverified `Confirmed` items are automatically downgraded to `Unclear`; `Missing` items never carry invented quotes. |
| **Deterministic Missing-Decision Checks** | Checks every request for absent essentials (deadline, budget, content owner, target users, acceptance criteria, and payment/SMS providers when those features are mentioned). |
| **Vague-Term Rule Engine** | Detects subjective words across categories, counts repeated occurrences, checks whether context was given (e.g., `secure` with vs. without encryption details), and suggests concrete follow-ups. |
| **Intelligence & Warnings Panel** | Groups vague wording alongside optional slots for unconfirmed assumptions, missing dependencies, and possible conflicts — clearly marked for human review. |
| **Editable Clarification Questions** | Prioritised (`High`, `Medium`, `Low`) questions you can edit, add to, delete, copy individually or all at once, and expand to store client answers. |
| **8-Section Editable Brief & Checklist** | Covers overview, scope, deliverables, functional requirements, constraints, timeline, responsibilities, and definition of done. Lets you apply saved question answers straight into brief sections, manage a deliverables checklist, and copy/download the brief. |
| **Light & Dark Mode** | Flicker-free theme toggle in the header that remembers your preference and respects your system theme. |
| **Safe Fallback & Error Handling** | If Gemini is unavailable or no API key is set, the backend retries once and safely falls back to local deterministic extraction. If the API is unreachable, the UI shows a clear error with **Retry** and **Preview with demo data**. |

---

## Architecture & Key Technical Decisions

```mermaid
flowchart TB
    UI["Frontend (Next.js 15 + React 19 + Tailwind v4)"]
    Rules["Vague-Term Rule Engine (TypeScript)"]
    API["Backend API (FastAPI + Pydantic v2)"]
    AI["Gemini API (Structured JSON)"]
    Fallback["Deterministic Local Extractor"]
    Verify["Exact-Quote Verifier"]
    Checklist["Missing-Decision Checklist"]

    UI --> Rules
    UI -- "POST /api/analyze" --> API
    API --> AI
    AI -- "on failure / no key (after 1 retry)" --> Fallback
    AI --> Verify
    Fallback --> Verify
    Verify --> Checklist
    Checklist -- "Validated JSON" --> UI
```

| Layer | Technology | Why We Chose It |
| --- | --- | --- |
| **Frontend** | Next.js `15.5`, React 19, TypeScript, Tailwind CSS v4 | Fast, responsive UI with clean component boundaries and easy Vercel deployment. |
| **Backend API** | Python, FastAPI | Clean request validation, automatic OpenAPI docs, and simple async handling. |
| **AI Extraction** | Google Gemini API (`google-genai`) | Returns structured JSON from messy plain-English client requests. |
| **Schema Validation** | Pydantic v2 (`extra="forbid"`) | Strictly enforces the response shape and rejects malformed inputs/outputs. |
| **Vague-Term Engine** | Pure TypeScript (`vagueTerms.ts`) | Fast, predictable wording checks with zero AI cost and consistent unit tests. |
| **Testing** | Python `unittest` + FastAPI `TestClient`, Node `--test` | Verifies API bounds, quote downgrading, fallbacks, and vague-term rules automatically. |
| **Storage** | Stateless (no database in Round 2) | Keeps setup lightweight and avoids storing private client messages unnecessarily. |

---

## Project Structure

```text
.
├── backend/
│   ├── main.py                     # FastAPI app (GET /health, POST /api/analyze, CORS)
│   ├── schemas.py                  # Strict Pydantic v2 request/response models
│   ├── extractor.py                # Gemini extraction + 1 retry + deterministic fallback
│   ├── verifier.py                 # Exact-quote verification & status downgrade logic
│   ├── missing_checklist.py        # Rule-based missing-decision & provider checks
│   ├── requirements.txt            # Python dependencies
│   ├── .env.example                # Backend environment template
│   └── tests/                      # 28 automated backend tests
├── frontend/
│   ├── src/
│   │   ├── app/                    # Next.js App Router layout, page & light/dark theme tokens
│   │   ├── components/             # Input, split view, findings, vague terms, warnings, questions, brief & theme toggle
│   │   ├── lib/                    # API client, sample presets, deterministic mock mode & vague-term engine
│   │   └── types/                  # Shared TypeScript API contract
│   ├── tests/                      # 9 automated vague-term rule engine tests
│   └── .env.example                # Frontend environment template
├── tests/
│   └── sample_requests.json        # 8 anonymised sample client requests
├── documentation/                  # Problem statement & Round 1 proposal
└── README.md
```

---

## How to Run Locally

You need **Node.js 20+** and **Python 3.11+**. Run the backend and frontend in two separate terminals.

### 1. Start the Backend (`FastAPI`)

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
# Optional: add your GEMINI_API_KEY inside backend/.env
.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

- Health check: `http://127.0.0.1:8000/health` → `{"status":"ok"}`
- If `GEMINI_API_KEY` is left blank, the backend still runs using its deterministic local extractor (with exact-quote verification and missing-decision checks active).

### 2. Start the Frontend (`Next.js`)

```bash
cd frontend
npm install
cp .env.example .env.local
```

Set the backend URL inside `frontend/.env.local` (leave blank if you want local demo mock mode):

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Then start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

### 3. Run Checks & Automated Tests

```bash
# Frontend typecheck & unit tests (9 tests)
npm --prefix frontend run typecheck
npm --prefix frontend test

# Backend unit & endpoint tests (28 tests)
backend/.venv/bin/python -m unittest discover -s backend/tests -v
```

### Shared API Contract (`POST /api/analyze`)

**Request**
```json
{
  "request_text": "Build a modern e-commerce website quickly with login, payments and an admin dashboard."
}
```

**Response (core fields)**
```json
{
  "original_text": "Build a modern e-commerce website quickly with login, payments and an admin dashboard.",
  "items": [
    {
      "id": "req-1",
      "category": "feature",
      "label": "User login functionality",
      "status": "Confirmed",
      "quote": "with login",
      "quote_verified": true,
      "reason": "Explicitly stated in the request."
    }
  ],
  "vague_terms": [
    { "term": "modern", "explanation": "Define style, brand guidelines, or reference websites." }
  ],
  "questions": [
    {
      "id": "q-1",
      "priority": "High",
      "question": "Which payment provider should we use (e.g., Razorpay, Stripe)?",
      "related_item_id": "req-3"
    }
  ],
  "brief": {
    "summary": "To be confirmed",
    "confirmed_deliverables": ["E-commerce website", "User login functionality"],
    "open_decisions": ["Design style ('modern')", "Payment gateway provider"]
  }
}
```

---

## Automated Testing Summary

All automated tests pass on the current `main` branch:

- **Backend — 28 / 28 passing** (`backend/tests/`):
  - Deterministic extraction & word-boundary vague-term matching
  - Exact-quote verification (case/whitespace normalization, rejecting absent quotes, downgrading unverified `Confirmed` → `Unclear`, clearing quotes on `Missing`)
  - Missing-decision checklist & payment/SMS provider detection
  - Gemini JSON schema parsing, 1 retry on failure, safe local fallback on repeated errors
  - FastAPI `/health` and `/api/analyze` validation (missing/blank/short/oversized/unknown fields return HTTP `422`; internal errors return a safe HTTP `500`)
- **Frontend — 9 / 9 passing** (`frontend/tests/vagueTerms.test.ts`):
  - Empty/clean inputs, single and multiple term detection, repeated occurrence grouping, hyphen/space variations, and context-aware `secure` checks
- **Typecheck & syntax:** `tsc --noEmit` and `python3 -m py_compile backend/*.py` both pass with zero errors.

---

## Team Contributions

**Team Name:** Null Pointers — Jaypee Institute of Information Technology, Noida

| Member | Role / Phase | What They Built |
| --- | --- | --- |
| **Labhansh Vashisht** | Team Lead · Phase 1 (Frontend Core) | Built the Next.js input workspace, API contract and client (`analyzeClient.ts`, `samples.ts`, `analysis.ts`), mock mode, split-view original-text quote highlighter, filterable findings list, loading/error states, and dark mode (`ThemeToggle.tsx` + theme tokens). |
| **Mohd. Nauman Ali** | Backend & AI · Phase 2 | Built the FastAPI service (`main.py`), strict Pydantic v2 schemas (`schemas.py`), Gemini extraction with retry and deterministic fallback (`extractor.py`), exact-quote verifier (`verifier.py`), and missing-decision checklist (`missing_checklist.py`). |
| **Shambhavi Singh** | Brief & UX Flow · Phase 3 | Built `ClarificationQuestionsPanel.tsx` (editable prioritised questions + client answer drafts + copy), `ProjectBriefPanel.tsx` (8-section editable brief, deliverables checklist, apply-answer flow, copy/download), and `IntelligenceWarningsPanel.tsx`, plus header navigation and input panel polish. |
| **Nishita Gupta** | Rule Engine & QA · Phase 4 | Built the rule-based vague-term engine (`vagueTerms.ts`), `VagueTermsPanel.tsx`, 8 anonymised sample requests (`tests/sample_requests.json`), 9 frontend unit tests (`vagueTerms.test.ts`), and 28 backend automated tests (`backend/tests/`). |

---

## Responsible Design & Disclosures

- **Privacy & minimal data:** No login, no database, and no permanent storage of pasted requests in Round 2. The UI displays a clear warning asking users not to paste passwords, payment details, or private client personal data without permission.
- **Security:** `GEMINI_API_KEY` stays strictly on the backend (`.env` is gitignored). All API inputs are length-bounded (`10–5,000` chars) and strictly schema-validated.
- **Human oversight:** AI output is always a draft. Users can review exact quotes, edit or delete questions, enter client answers, and revise every brief section before sharing.
- **External services & libraries:**
  - **AI Model:** Google Gemini API via `google-genai` (configured via `GEMINI_MODEL`, defaulting to `gemini-3.5-flash-lite` in `backend/.env.example`)
  - **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Lucide React
  - **Backend:** FastAPI, Uvicorn, Pydantic v2, `python-dotenv`
  - **AI-assisted development:** AI coding assistants were used to help draft code, structure documentation, and review changes; all features, merges, and tests were reviewed and run by the team.

---

## Known Limitations & Round 3 Roadmap

**Current Round 2 limitations:**
- The backend returns `vague_terms` plus the base `brief` fields (`summary`, `confirmed_deliverables`, `open_decisions`). The extended `warnings` categories (`possible_assumptions`, `missing_dependencies`, `conflicting_requirements`) and extra 8-section `brief` fields are supported in the frontend UI and mock presets, and safely default to `0` / `To be confirmed` on live API responses until populated server-side.
- When `GEMINI_API_KEY` is missing or unreachable, the backend falls back to sentence-level deterministic extraction — which may mark an entire sentence `Unclear` if a single vague word appears alongside concrete features.
- `frontend/src/components/IntegrationSlotsStrip.tsx` is a legacy placeholder component from early scaffolding and is no longer mounted.

**Planned for Round 3 — The Finish:**
1. **Better proof:** Phrase-level fallback extraction and richer span highlighting directly inside the original request.
2. **Better questions:** Dependency-aware question ordering and server-side generation for assumptions, dependencies, and conflicts.
3. **Visual requirement map:** Interactive diagram (React Flow) showing how confirmed, unclear, and missing requirements connect.
4. **Deployment & user-feedback polish:** Document live user testing results, accessibility review, and production hardening.

---

*Built for CodeOfDuty / BriefReady — Round 2 submission (`https://forms.gle/2hFyNPk3v1SWsS3w9`).*
