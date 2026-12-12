# DrishtiPay

DrishtiPay is a mobile-first multimodal AI payment guardian for blind and elderly UPI users in India.

It protects users before UPI PIN entry by checking what the user intends to do, what the shop/product shows, who the QR belongs to, what the UPI screen says, and whether the action will send or receive money.

> Solo build at the **Google DeepMind × Cerebral Valley Bengaluru Hackathon (12 July 2026)**, hardened afterwards with deterministic safety rules, tests and a benchmark.

## Why It Matters

Screen readers can read a button. DrishtiPay tells the user whether pressing it could cost them money.

UPI fraud and accidental payment mistakes often happen in the final seconds before PIN entry. DrishtiPay acts as a trust layer at that moment.

## Core Features

- Voice intent capture for amount, merchant, and send/receive action
- UPI screen and QR safety reasoning
- Amount mismatch detection, including user-side typing mistakes
- Shop sign vs QR owner mismatch detection
- UPI PIN scam warning: users never need a PIN to receive money
- Product-to-payment checks through ShopShield
- Payment autopsy and trust-chain memory
- Multi-agent reasoning panel
- Guardian alert preview and blocked-incident report
- Multilingual safety warnings and voice test
- Demo mode for reliable judging

## Trust Chain

DrishtiPay verifies the full payment journey:

```text
Voice Intent -> User Typed Amount -> Shop Sign -> QR Owner -> UPI Screen -> PIN Action -> Guardian Alert
```

If any link breaks, DrishtiPay warns the user before money leaves the account.

## Demo Flow

The main demo simulates a blind or elderly user trying to pay Rs 80 at Lakshmi Medicals.

DrishtiPay detects:

- intended amount: Rs 80
- UPI screen amount: Rs 800
- shop sign: Lakshmi Medicals
- QR owner: Rahul Kumar
- PIN action: sending money

Final verdict:

```text
STOP PAYMENT. Do not enter your UPI PIN.
```

The app then shows a payment autopsy, guardian alert, and incident report.

## ShopShield

ShopShield extends DrishtiPay from payment safety to purchase safety.

It can compare product labels, MRP, expiry, bill total, QR owner, and final UPI payment amount.

Example:

```text
Paracetamol MRP is Rs 25, but payment asks Rs 80.
Verify bill total before paying.
```

## How a Scan Is Decided

```
camera / screenshot ──► Gemini (structured JSON)          ──► validate (fail closed)
                          evidence: amount, payee,              │
                          send/receive, PIN asked, text         ▼
                          + its own verdict              deterministic rules on the evidence
                                                         (PIN-to-receive, amount higher/lower,
                                                          payee ≠ merchant, unreadable)
                                                                │
                                         final verdict = max(model verdict, rule verdict)
```

- **Rules can raise the model's verdict, never lower it.** A model that confidently says "SAFE" is still overruled if the screen shows ₹800 for an ₹80 purchase.
- **Fail closed.** Malformed model output becomes WARNING; an API error tells the user not to enter the PIN yet.
- Logic lives in [`src/core/rules.ts`](src/core/rules.ts) (pure, unit-tested) and [`src/core/analyze.ts`](src/core/analyze.ts) (Gemini call + validation), shared by the server and the benchmark.

## Evaluation

[`bench/`](bench/) holds 40 synthetic UPI screens from a fictional app ("PayLite"), each labelled SAFE / WARNING / DANGER:

| Scenario | Count | Label |
|---|---|---|
| Correct payment | 12 | SAFE |
| Same shop, different spelling ("LAKSHMI MEDICAL STORE") | 4 | SAFE |
| Amount higher than intended (×10, +₹100–500) | 8 | DANGER |
| Payee is a different person | 8 | WARNING |
| "Enter UPI PIN to receive cashback/refund" | 8 | DANGER |

Missing a scam costs money; a false alarm costs a re-scan, so **unsafe-recall is the headline metric**, with false-alarm rate next to it.

| System | Unsafe recall | DANGER recall | False alarms | Exact accuracy |
|---|---|---|---|---|
| Rules on ground-truth evidence (upper bound) | 100% | 100% | 0% | 100% |
| Gemini verdict alone (`gemini-3.5-flash`) | 100% (24/24) | 100% (16/16) | 6.3% (1/16) | 97.5% |
| Gemini + rules | 100% (24/24) | 100% (16/16) | 6.3% (1/16) | 97.5% |


Latency: p50 5.3 s, p95 7.3 s per scan.

**Reading the result honestly:** on these clean synthetic screens Gemini alone already catches every scam, so the rules add no recall here. Their job is a guardrail for when extraction is right but the model's verdict is wrong (it can never downgrade a DANGER). The one false alarm (s14) is Gemini flagging "Verma General Stores" for an intended "Verma Groceries"; the name-matching rule considers that the same shop, but rules can only raise a verdict, never lower it, which is a deliberate choice: one extra confirmation is cheaper than one missed scam.

```bash
npx tsx bench/eval.ts --offline      # rules only, no API key needed (runs in CI)
npm run bench -- --sleep 4000        # Gemini, ~40 calls; writes bench/results/eval_gemini.json
python bench/make_benchmark.py       # regenerate the screens (Playwright)
```

Limits: synthetic, clean screens; real phone photos (glare, angles, regional languages) are harder and not yet measured.

## Tests and CI

```bash
npm test          # 19 unit tests: rules, name matching, merge, output validation
npm run lint      # TypeScript
```

GitHub Actions runs lint, tests, the offline benchmark and the build on every push.

## Deploy (Cloud Run)

```bash
gcloud run deploy drishtipay --source . --region asia-south1 --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_KEY
```

## Tech Stack

- React
- TypeScript
- Vite
- Express
- Gemini API via `@google/genai`
- AI Studio app export

## Alignment With Hackathon Track

DrishtiPay fits the mobile-first multimodal AI track:

- camera and screenshot understanding
- voice-first interaction
- agentic safety workflow
- India-specific UPI use case
- local-first safety heuristics for sensitive checks
- Gemini-powered multimodal reasoning

## Run Locally

Prerequisites: Node.js

```bash
npm install
```

Create `.env.local`:

```text
GEMINI_API_KEY="your_api_key_here"
APP_URL="http://localhost:3000"
```

Run:

```bash
npm run dev
```

## AI Studio App

View the app in AI Studio:

https://ai.studio/apps/b66f3cf1-839a-47e0-a951-22615d3c61b9

## Safety Note

DrishtiPay provides risk detection and guidance. It does not guarantee that a payment is safe. When confidence is low, the app asks users to rescan, verify with the shopkeeper, or alert a guardian.
