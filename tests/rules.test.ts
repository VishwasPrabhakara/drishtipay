import { describe, expect, it } from "vitest";
import { evaluateRules, mergeVerdict, namesMatch, type ScreenEvidence } from "../src/core/rules";
import { validateModelOutput } from "../src/core/analyze";

const screen = (over: Partial<ScreenEvidence> = {}): ScreenEvidence => ({
  detectedAmount: 80,
  detectedRecipient: "Lakshmi Medicals",
  screenAction: "send",
  pinRequested: true,
  visibleText: "Paying Lakshmi Medicals ₹80",
  ...over,
});
const intent = { amount: 80, recipient: "Lakshmi Medicals" };
const rules = (ev: ScreenEvidence) => evaluateRules(intent, ev).map((f) => f.rule);

describe("evaluateRules", () => {
  it("passes a matching payment", () => {
    expect(evaluateRules(intent, screen())).toEqual([]);
  });

  it("flags ₹800 instead of ₹80 as DANGER", () => {
    const [f] = evaluateRules(intent, screen({ detectedAmount: 800 }));
    expect(f).toMatchObject({ rule: "amount_higher", risk: "DANGER" });
  });

  it("treats paise rounding as a match", () => {
    expect(rules(screen({ detectedAmount: 80.4 }))).toEqual([]);
  });

  it("warns when the amount is lower than intended", () => {
    expect(rules(screen({ detectedAmount: 8 }))).toEqual(["amount_lower"]);
  });

  it("flags a PIN request on a receive screen", () => {
    expect(rules(screen({ screenAction: "receive" }))).toContain("receive_with_pin");
  });

  it("flags PIN + cashback wording even if the action was misread as send", () => {
    expect(rules(screen({ visibleText: "Enter UPI PIN to claim ₹2,000 cashback" }))).toContain("receive_with_pin");
  });

  it("does not flag a normal send screen that asks for a PIN", () => {
    expect(rules(screen())).not.toContain("receive_with_pin");
  });

  it("warns when the payee is a different person", () => {
    expect(rules(screen({ detectedRecipient: "Rahul Kumar" }))).toEqual(["payee_mismatch"]);
  });

  it("warns when nothing could be read", () => {
    expect(rules(screen({ detectedAmount: null, detectedRecipient: null, pinRequested: false }))).toEqual(["unreadable"]);
  });

  it("skips checks the user gave no intent for", () => {
    expect(evaluateRules({ amount: null, recipient: null }, screen({ detectedAmount: 999 }))).toEqual([]);
  });
});

describe("namesMatch", () => {
  it.each([
    ["Lakshmi Medicals", "LAKSHMI MEDICAL STORE", true],
    ["Verma Groceries", "Verma General Stores", true],
    ["Lakshmi Medicals", "Rahul Kumar", false],
    ["Lakshmi Medicals", "Sri Ganesh Medicals", false],
  ])("%s vs %s -> %s", (a, b, expected) => {
    expect(namesMatch(a, b)).toBe(expected);
  });
});

describe("mergeVerdict", () => {
  it("lets rules raise a SAFE model verdict", () => {
    const findings = evaluateRules(intent, screen({ detectedAmount: 800 }));
    expect(mergeVerdict("SAFE", findings).riskLevel).toBe("DANGER");
  });

  it("never lowers the model's verdict", () => {
    expect(mergeVerdict("DANGER", []).riskLevel).toBe("DANGER");
  });
});

describe("validateModelOutput", () => {
  it("fails closed on unknown risk levels", () => {
    expect(validateModelOutput({ riskLevel: "maybe" }).riskLevel).toBe("WARNING");
  });

  it("parses rupee strings and null-like names", () => {
    const out = validateModelOutput({ riskLevel: "safe", detectedAmount: "₹1,200", detectedRecipient: "null" });
    expect(out).toMatchObject({ riskLevel: "SAFE", detectedAmount: 1200, detectedRecipient: null });
  });

  it("handles garbage input", () => {
    const out = validateModelOutput("not json");
    expect(out).toMatchObject({ riskLevel: "WARNING", detectedAmount: null, screenAction: "unknown", details: [] });
  });
});
