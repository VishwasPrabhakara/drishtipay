import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { analyzePayment, MODEL } from "./src/core/analyze";

dotenv.config({ path: [".env.local", ".env"] });

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Increase payload limit for base64 image uploads
  app.use(express.json({ limit: "10mb" }));

  // Shared lazy initializer for Gemini API
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in the Secrets/Settings panel.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API endpoints
  app.post("/api/scan-payment", async (req, res) => {
    const { image, intendedAmount, intendedRecipient } = req.body ?? {};
    if (!image || typeof image !== "string") {
      return res.status(400).json({ error: "Missing image data" });
    }
    const amount = Number(String(intendedAmount ?? "").replace(/[₹,\s]/g, ""));
    try {
      const analysis = await analyzePayment(image, {
        amount: Number.isFinite(amount) && amount > 0 ? amount : null,
        recipient: typeof intendedRecipient === "string" && intendedRecipient.trim() ? intendedRecipient.trim() : null,
      });
      res.json(analysis);
    } catch (err: any) {
      console.error("Payment Scan Error:", err);
      // Fail closed: if we cannot check, tell the user not to pay yet.
      res.status(500).json({
        error: err.message || "Failed to scan payment image",
        riskLevel: "DANGER",
        voiceReadout: "Sorry, DrishtiPay was unable to verify the screen. Please seek assistance or use extreme caution before entering your PIN.",
        details: ["Technical error occurred during image processing."],
      });
    }
  });

  app.post("/api/localize-verdict", async (req, res) => {
    const verdict = req.body?.verdict;
    const language = req.body?.language;
    try {
      if (!verdict) {
        return res.status(400).json({ error: "Missing verdict object" });
      }

      const ai = getGeminiClient();

      const prompt = `You are DrishtiPay's translation and localization expert.
Translate the following UPI transaction safety scan verdict into extremely simple, natural, warm, everyday language in ${language} suitable for a blind, low-vision, or elderly Indian user.

CRITICAL RULES:
1. DO NOT do word-by-word or literal machine translation. Use colloquial, everyday phrasing that is natural and instantly understandable.
2. Keep financial terms clear and in their standard spoken Indian terms: UPI, PIN, QR code, amount, merchant, receive, send. Do not try to translate standard terms like "PIN" or "UPI" or "QR code" into obscure words.
3. For UPI PIN warnings, be extremely direct and urgent.
4. NEVER say the transaction is "safe" or "सुरक्षित" (or equivalent in ${language}) unless the amount, receiver, and intent are all verified as matching.
5. If confidence in the verdict is low or if there is any ambiguity, tell the user in the "confidenceText" to ask the shopkeeper or a trusted person.
6. Use short sentences for voice output ("spokenAlert") so it is easy to hear and understand.
7. Avoid formal, legal, or highly technical language. Speak like a caring family member or guardian.

The input verdict details are:
- Risk Level: ${verdict.riskLevel}
- Detected Amount: ${verdict.detectedAmount ?? 'None'}
- Intended Amount: ${verdict.intendedAmount ?? 'None'}
- Detected Recipient: ${verdict.detectedRecipient ?? 'None'}
- Intended Recipient: ${verdict.intendedRecipient ?? 'None'}
- Is UPI Receive Scam: ${verdict.isReceiveScam ? 'Yes' : 'No'}
- Amount Mismatch: ${verdict.amountMismatch ? 'Yes' : 'No'}
- Recipient Mismatch: ${verdict.recipientMismatch ? 'Yes' : 'No'}
- Base Warning Message: ${verdict.warningMessage ?? ''}
- Base Voice Readout: ${verdict.voiceReadout ?? ''}
- Base Details: ${JSON.stringify(verdict.details ?? [])}

Provide your localization in the requested JSON structure:
{
  "riskLabel": "A simple, clear, and highly visible translation of the risk level (SAFE, WARNING, DANGER) combined with its local language meaning",
  "headline": "A short, attention-grabbing, direct warning or confirmation headline",
  "spokenAlert": "A highly vocal, natural, simple, short-sentence readout suitable for text-to-speech for a blind or elderly user",
  "simpleExplanation": "A very simple, warm, everyday explanation of what was found on the payment screen",
  "nextAction": "Clear, step-by-step action instruction (e.g., 'Do not enter your PIN', 'Ask the shopkeeper')",
  "confidenceText": "Indicator of safety scan confidence. If confidence is low or there is any risk, instruct them to ask a trusted person or shopkeeper",
  "guardianAlertText": "A quick text alert suitable for sending to a family guardian or helper describing the situation"
}`;

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLabel: { type: Type.STRING },
              headline: { type: Type.STRING },
              spokenAlert: { type: Type.STRING },
              simpleExplanation: { type: Type.STRING },
              nextAction: { type: Type.STRING },
              confidenceText: { type: Type.STRING },
              guardianAlertText: { type: Type.STRING }
            },
            required: [
              "riskLabel",
              "headline",
              "spokenAlert",
              "simpleExplanation",
              "nextAction",
              "confidenceText",
              "guardianAlertText"
            ]
          }
        }
      });

      const resultText = response.text || "{}";
      const parsed = JSON.parse(resultText);
      res.json(parsed);

    } catch (err: any) {
      console.error("Localization Error:", err);
      res.status(500).json({
        riskLabel: verdict.riskLevel,
        headline: verdict.warningMessage || "Scan completed",
        spokenAlert: verdict.voiceReadout || "Please check details.",
        simpleExplanation: "An unexpected error occurred during translation. Please verbally confirm details with shopkeeper.",
        nextAction: "Confirm details verbally.",
        confidenceText: "Confidence: Low due to system error. Seek trusted help.",
        guardianAlertText: `Payment alert for relative. Status: ${verdict.riskLevel}.`
      });
    }
  });

  // Serve static files / Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
