// Screen analysis shared by the API server and the benchmark script:
// Gemini extracts evidence + a verdict, the output is validated, then the
// deterministic rules are applied on top.

import { GoogleGenAI, Type } from "@google/genai";
import { evaluateRules, mergeVerdict, type Intent, type RiskLevel, type ScreenEvidence, type RuleFinding } from "./rules";

export const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

export interface ModelOutput extends ScreenEvidence {
  riskLevel: RiskLevel;
  isReceiveScam: boolean;
  amountMismatch: boolean;
  recipientMismatch: boolean;
  warningMessage: string;
  voiceReadout: string;
  details: string[];
}

export interface Analysis extends ModelOutput {
  modelRisk: RiskLevel;
  ruleRisk: RiskLevel;
  findings: RuleFinding[];
  latencyMs: number;
}

const LEVELS: RiskLevel[] = ["SAFE", "WARNING", "DANGER"];

const numOrNull = (v: unknown): number | null => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/[₹,\s]/g, ""));
    return Number.isFinite(n) && v.trim() !== "" ? n : null;
  }
  return null;
};

const strOrNull = (v: unknown): string | null =>
  typeof v === "string" && v.trim() && !/^(null|none|n\/a)$/i.test(v.trim()) ? v.trim() : null;

/** Coerce the model's JSON into a safe shape. Unknown risk levels fail closed to WARNING. */
export function validateModelOutput(raw: unknown): ModelOutput {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const risk = String(o.riskLevel ?? "").toUpperCase() as RiskLevel;
  const action = String(o.screenAction ?? "").toLowerCase();
  return {
    riskLevel: LEVELS.includes(risk) ? risk : "WARNING",
    detectedAmount: numOrNull(o.detectedAmount),
    detectedRecipient: strOrNull(o.detectedRecipient),
    screenAction: action === "send" || action === "receive" ? action : "unknown",
    pinRequested: o.pinRequested === true,
    visibleText: typeof o.visibleText === "string" ? o.visibleText.slice(0, 500) : "",
    isReceiveScam: o.isReceiveScam === true,
    amountMismatch: o.amountMismatch === true,
    recipientMismatch: o.recipientMismatch === true,
    warningMessage: typeof o.warningMessage === "string" ? o.warningMessage : "",
    voiceReadout: typeof o.voiceReadout === "string" ? o.voiceReadout : "",
    details: Array.isArray(o.details) ? o.details.filter((d): d is string => typeof d === "string") : [],
  };
}

export const SYSTEM_INSTRUCTION = `You are DrishtiPay, a UPI payment-safety assistant for blind, low-vision and elderly users in India.
Analyse an image of a UPI payment screen, QR stand, bill or storefront, compare it with what the user intends to pay, and report:
1. Evidence, exactly as seen: the amount (number only), the payee name shown by the UPI app or QR, whether the screen is for sending or receiving money (screenAction), whether it asks for a UPI PIN (pinRequested), and a short transcription of the key text (visibleText).
2. A verdict: DANGER if the screen asks for a PIN to receive or claim money, or the amount is higher than intended; WARNING if the payee differs from the merchant the user named or anything is unclear; SAFE only if amount, payee and action all match.
Rule to remember: a UPI PIN is only entered to SEND money, never to receive it.
Write voiceReadout for a blind or elderly listener: short sentences, warm, urgent when there is danger.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    riskLevel: { type: Type.STRING, enum: LEVELS },
    detectedAmount: { type: Type.NUMBER, nullable: true },
    detectedRecipient: { type: Type.STRING, nullable: true },
    screenAction: { type: Type.STRING, enum: ["send", "receive", "unknown"] },
    pinRequested: { type: Type.BOOLEAN },
    visibleText: { type: Type.STRING },
    isReceiveScam: { type: Type.BOOLEAN },
    amountMismatch: { type: Type.BOOLEAN },
    recipientMismatch: { type: Type.BOOLEAN },
    warningMessage: { type: Type.STRING },
    voiceReadout: { type: Type.STRING },
    details: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "riskLevel", "detectedAmount", "detectedRecipient", "screenAction", "pinRequested", "visibleText",
    "isReceiveScam", "amountMismatch", "recipientMismatch", "warningMessage", "voiceReadout", "details",
  ],
};

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is missing. Add it to .env.local.");
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

export function splitDataUrl(image: string): { mimeType: string; data: string } {
  const m = image.match(/^data:([^;]+);base64,(.*)$/s);
  return m ? { mimeType: m[1], data: m[2] } : { mimeType: "image/jpeg", data: image };
}

export async function analyzePayment(image: string, intent: Intent): Promise<Analysis> {
  const start = Date.now();
  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: [
      { inlineData: splitDataUrl(image) },
      {
        text: `The user intends to pay: amount = ${intent.amount ?? "not specified"}, recipient = ${intent.recipient ?? "not specified"}.`,
      },
    ],
    config: { systemInstruction: SYSTEM_INSTRUCTION, responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA },
  });

  let raw: unknown = {};
  try {
    raw = JSON.parse(response.text || "{}");
  } catch {
    raw = {}; // malformed JSON -> validator fails closed to WARNING
  }
  const model = validateModelOutput(raw);
  const merged = mergeVerdict(model.riskLevel, evaluateRules(intent, model));

  return {
    ...model,
    riskLevel: merged.riskLevel,
    modelRisk: merged.modelRisk,
    ruleRisk: merged.ruleRisk,
    findings: merged.findings,
    details: [...model.details, ...merged.findings.map((f) => f.reason)],
    latencyMs: Date.now() - start,
  };
}
