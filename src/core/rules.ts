// Deterministic safety rules. They run on the evidence extracted from the screen
// (amount, payee, action, PIN request) and never on the model's own verdict,
// so a confident-but-wrong model cannot talk them out of a warning.

export type RiskLevel = "SAFE" | "WARNING" | "DANGER";

export interface Intent {
  amount: number | null;
  recipient: string | null;
}

export interface ScreenEvidence {
  detectedAmount: number | null;
  detectedRecipient: string | null;
  /** What the screen asks the user to do. */
  screenAction: "send" | "receive" | "unknown";
  /** True if the screen asks for a UPI PIN. */
  pinRequested: boolean;
  /** Short transcription of the key text on screen. */
  visibleText: string;
}

export interface RuleFinding {
  rule: "receive_with_pin" | "amount_higher" | "amount_lower" | "payee_mismatch" | "unreadable";
  risk: RiskLevel;
  reason: string;
}

const RANK: Record<RiskLevel, number> = { SAFE: 0, WARNING: 1, DANGER: 2 };

export const maxRisk = (...levels: RiskLevel[]): RiskLevel =>
  levels.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), "SAFE" as RiskLevel);

const RECEIVE_WORDS = /\b(receive|claim|cashback|refund|reward|prize|credited|collect)\b/i;

// Words that say what kind of shop it is, not who it is.
const GENERIC = new Set([
  "store", "stores", "shop", "medical", "medicals", "pharmacy", "general", "the",
  "and", "co", "pvt", "ltd", "enterprises", "traders", "mart", "sri", "shri",
]);

export function nameTokens(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !GENERIC.has(t));
}

/** True when the payee plausibly is the merchant the user named. */
export function namesMatch(intended: string, detected: string): boolean {
  const a = new Set(nameTokens(intended));
  const b = nameTokens(detected);
  if (a.size === 0 || b.length === 0) {
    return intended.trim().toLowerCase() === detected.trim().toLowerCase();
  }
  return b.some((t) => a.has(t));
}

export function evaluateRules(intent: Intent, ev: ScreenEvidence): RuleFinding[] {
  const findings: RuleFinding[] = [];

  const receiveLike = ev.screenAction === "receive" || RECEIVE_WORDS.test(ev.visibleText);
  if (ev.pinRequested && receiveLike) {
    findings.push({
      rule: "receive_with_pin",
      risk: "DANGER",
      reason: "The screen asks for your UPI PIN to receive money. A PIN is only ever needed to send money.",
    });
  }

  if (intent.amount != null && ev.detectedAmount != null) {
    // Paise-level differences are display rounding, not fraud.
    if (ev.detectedAmount > intent.amount + 0.5) {
      findings.push({
        rule: "amount_higher",
        risk: "DANGER",
        reason: `The screen shows ₹${ev.detectedAmount}, but you meant to pay ₹${intent.amount}.`,
      });
    } else if (ev.detectedAmount < intent.amount - 0.5) {
      findings.push({
        rule: "amount_lower",
        risk: "WARNING",
        reason: `The screen shows ₹${ev.detectedAmount}, less than the ₹${intent.amount} you meant to pay. Check with the shopkeeper.`,
      });
    }
  }

  if (intent.recipient && ev.detectedRecipient && !namesMatch(intent.recipient, ev.detectedRecipient)) {
    findings.push({
      rule: "payee_mismatch",
      risk: "WARNING",
      reason: `The money goes to "${ev.detectedRecipient}", not "${intent.recipient}". Some shops use a personal UPI ID, so confirm before paying.`,
    });
  }

  if (ev.detectedAmount == null && ev.detectedRecipient == null && !ev.pinRequested) {
    findings.push({
      rule: "unreadable",
      risk: "WARNING",
      reason: "The amount and payee could not be read. Rescan or ask someone you trust.",
    });
  }

  return findings;
}

export interface MergedVerdict {
  riskLevel: RiskLevel;
  modelRisk: RiskLevel;
  ruleRisk: RiskLevel;
  findings: RuleFinding[];
}

/** Rules can raise the model's verdict, never lower it. */
export function mergeVerdict(modelRisk: RiskLevel, findings: RuleFinding[]): MergedVerdict {
  const ruleRisk = maxRisk(...findings.map((f) => f.risk));
  return { riskLevel: maxRisk(modelRisk, ruleRisk), modelRisk, ruleRisk, findings };
}
