# DrishtiPay

DrishtiPay is a mobile-first multimodal AI payment guardian for blind and elderly UPI users in India.

It protects users before UPI PIN entry by checking what the user intends to do, what the shop/product shows, who the QR belongs to, what the UPI screen says, and whether the action will send or receive money.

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
