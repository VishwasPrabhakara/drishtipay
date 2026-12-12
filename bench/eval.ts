/**
 * DrishtiPay benchmark: 40 synthetic UPI screens.
 *
 *   npx tsx bench/eval.ts --offline        # rules on ground-truth evidence (no API)
 *   npx tsx bench/eval.ts --sleep 4000     # Gemini, ~40 calls
 *
 * One Gemini call per screen gives two systems to compare:
 *   model        - Gemini's own verdict
 *   model+rules  - deterministic rules applied to the evidence Gemini extracted
 */
import dotenv from "dotenv";
dotenv.config({ path: [".env.local", ".env"] });
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateRules, mergeVerdict, type RiskLevel } from "../src/core/rules";
import { analyzePayment, MODEL } from "../src/core/analyze";

const HERE = dirname(fileURLToPath(import.meta.url));

interface Scenario {
  id: string;
  kind: string;
  label: RiskLevel;
  unsafe: boolean;
  image: string;
  intendedAmount: number | null;
  intendedRecipient: string | null;
  truth: { amount: number; payee: string; action: "send" | "receive"; pin: boolean };
}

interface Row {
  id: string;
  kind: string;
  label: RiskLevel;
  [system: string]: unknown;
}

export function metrics(rows: Row[], system: string) {
  const pred = (r: Row) => r[system] as RiskLevel;
  const unsafe = rows.filter((r) => r.label !== "SAFE");
  const safe = rows.filter((r) => r.label === "SAFE");
  const danger = rows.filter((r) => r.label === "DANGER");
  return {
    // Missing a scam costs money; a false alarm costs a re-scan. Recall is the headline.
    unsafe_recall: unsafe.filter((r) => pred(r) !== "SAFE").length / unsafe.length,
    danger_recall: danger.filter((r) => pred(r) === "DANGER").length / danger.length,
    false_alarm_rate: safe.filter((r) => pred(r) !== "SAFE").length / safe.length,
    exact_accuracy: rows.filter((r) => pred(r) === r.label).length / rows.length,
    missed: unsafe.filter((r) => pred(r) === "SAFE").map((r) => `${r.id}:${r.kind}`),
    false_alarms: safe.filter((r) => pred(r) !== "SAFE").map((r) => `${r.id}:${r.kind}`),
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const args = process.argv.slice(2);
  const offline = args.includes("--offline");
  const pause = Number(args[args.indexOf("--sleep") + 1]) || 0;
  if (!offline && !process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY not found in .env.local or .env. Add it, or run with --offline.");
    process.exit(1);
  }
  const scenarios: Scenario[] = JSON.parse(readFileSync(join(HERE, "scenarios.json"), "utf-8"));
  const rows: Row[] = [];
  const latencies: number[] = [];

  for (const s of scenarios) {
    const intent = { amount: s.intendedAmount, recipient: s.intendedRecipient };
    const row: Row = { id: s.id, kind: s.kind, label: s.label };

    // Upper bound: rules alone, given perfect evidence.
    const truthEvidence = {
      detectedAmount: s.truth.amount,
      detectedRecipient: s.truth.payee,
      screenAction: s.truth.action,
      pinRequested: s.truth.pin,
      visibleText: "",
    };
    row.rules_on_truth = mergeVerdict("SAFE", evaluateRules(intent, truthEvidence)).riskLevel;

    if (!offline) {
      const image = "data:image/png;base64," + readFileSync(join(HERE, s.image)).toString("base64");
      try {
        const a = await analyzePayment(image, intent);
        row.model = a.modelRisk;
        row.model_plus_rules = a.riskLevel;
        row.extracted = { amount: a.detectedAmount, payee: a.detectedRecipient, action: a.screenAction, pin: a.pinRequested };
        row.latency_ms = a.latencyMs;
        latencies.push(a.latencyMs);
      } catch (e) {
        row.model = row.model_plus_rules = "WARNING"; // API failure fails closed
        row.error = String(e);
      }
      console.log(`${s.id} ${s.kind.padEnd(18)} label=${s.label.padEnd(7)} model=${row.model} merged=${row.model_plus_rules}`);
      if (pause) await sleep(pause);
    }
    rows.push(row);
  }

  const systems = offline ? ["rules_on_truth"] : ["rules_on_truth", "model", "model_plus_rules"];
  const summary: Record<string, unknown> = { n: rows.length, model: offline ? null : MODEL };
  for (const sys of systems) summary[sys] = metrics(rows, sys);
  if (latencies.length) {
    const sorted = [...latencies].sort((a, b) => a - b);
    summary.latency_ms = { p50: sorted[Math.floor(sorted.length / 2)], p95: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] };
  }

  mkdirSync(join(HERE, "results"), { recursive: true });
  const out = join(HERE, "results", offline ? "eval_offline.json" : "eval_gemini.json");
  writeFileSync(out, JSON.stringify({ summary, rows }, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Saved ${out}`);
}

main();
