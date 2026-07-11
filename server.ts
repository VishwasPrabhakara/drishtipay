import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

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
    try {
      const { image, intendedAmount, intendedRecipient } = req.body;

      if (!image) {
        return res.status(400).json({ error: "Missing image data" });
      }

      // Extract base64 details
      let mimeType = "image/jpeg";
      let base64Data = image;
      if (image.includes(";base64,")) {
        const parts = image.split(";base64,");
        const match = parts[0].match(/data:(.*)/);
        if (match) {
          mimeType = match[1];
        }
        base64Data = parts[1];
      }

      const ai = getGeminiClient();

      const imagePart = {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      };

      const systemInstruction = `You are DrishtiPay, an expert AI safety companion for the Indian UPI economy (Unified Payments Interface), specializing in aiding blind, low-vision, and elderly users.
Your job is to analyze an image of a UPI payment screen, a QR code stand, a paper bill, or a storefront with a QR code, and compare it with the user's intended transaction details (intended amount and intended recipient) to detect scams, fraud, mistakes, and security risks.

Analyze the image carefully for these critical criteria:
1. SENDER VS RECEIVER DETECTION:
   - Identify if the screen is requesting the user to ENTER a UPI PIN to "receive" or "claim" money. This is a very common scam.
   - Core UPI Rule: "You never enter your UPI PIN to receive money. UPI PIN is ONLY entered to SEND money."
   - If the screen is a collect request or claim screen asking for PIN to receive money, set riskLevel to 'DANGER', isReceiveScam to true, and raise an immediate voice alert.

2. AMOUNT VERIFICATION:
   - Extract any visible monetary amounts (e.g., ₹80, ₹800, 80.00, etc.) on the payment screen.
   - Compare the detected amount with the user's intended amount.
   - If the detected amount is significantly higher than the user's intended amount (e.g. user intended ₹80, but screen shows ₹800), set riskLevel to 'DANGER', amountMismatch to true.

3. SHOP & RECIPIENT MISMATCH:
   - Look for any text indicating the merchant or business name (e.g. from the shop sign, paper receipt, or banner like "Lakshmi Medicals", "Verma Groceries").
   - Look for the official recipient UPI name shown on the UPI screen or QR code (e.g., "Rahul Kumar", "Lakshmi Medicals").
   - If there is a mismatch (e.g. shop sign says "Lakshmi Medicals" but the UPI QR owner name is "Rahul Kumar"), set riskLevel to 'WARNING', recipientMismatch to true.
   - Note: Some merchants use personal UPI IDs for business, which is a warning but not necessarily a danger, so riskLevel is usually 'WARNING' unless other danger signs exist.

Provide your analysis in the specified JSON format. Ensure the voiceReadout is highly supportive, warm, clear, and speaks directly to a blind or elderly person in a steady, urgent tone if danger is present. Include precise details.

Keep the JSON response matching the following structure:
{
  "riskLevel": "SAFE" | "WARNING" | "DANGER",
  "detectedAmount": number or null,
  "detectedRecipient": "string" or null,
  "isReceiveScam": boolean,
  "amountMismatch": boolean,
  "recipientMismatch": boolean,
  "warningMessage": "string",
  "voiceReadout": "string",
  "details": ["string"]
}`;

      const intendedAmountStr = intendedAmount ? String(intendedAmount) : "not specified";
      const intendedRecipientStr = intendedRecipient ? String(intendedRecipient) : "not specified";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          imagePart,
          {
            text: `Analyze this image for payment safety. The user intends to pay: Amount = ${intendedAmountStr}, Recipient = ${intendedRecipientStr}.`
          }
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.STRING, description: "Must be SAFE, WARNING, or DANGER" },
              detectedAmount: { type: Type.NUMBER, description: "The numeric UPI amount parsed from the image, or null if none seen" },
              detectedRecipient: { type: Type.STRING, description: "The recipient name parsed from the QR code/payment screen, or null if none seen" },
              isReceiveScam: { type: Type.BOOLEAN, description: "True if the screen asks for PIN to receive or claim money" },
              amountMismatch: { type: Type.BOOLEAN, description: "True if detected amount is higher or different from user intended amount" },
              recipientMismatch: { type: Type.BOOLEAN, description: "True if UPI account holder name doesn't align with merchant name" },
              warningMessage: { type: Type.STRING, description: "Brief visual headline warning text" },
              voiceReadout: { type: Type.STRING, description: "A friendly, vocal voice message suitable for blind or elderly users to read aloud. Be clear, warm, and highly safety-oriented." },
              details: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Bullet points detailing findings"
              }
            },
            required: [
              "riskLevel",
              "detectedAmount",
              "detectedRecipient",
              "isReceiveScam",
              "amountMismatch",
              "recipientMismatch",
              "warningMessage",
              "voiceReadout",
              "details"
            ]
          }
        }
      });

      const resultText = response.text || "{}";
      const parsed = JSON.parse(resultText);
      res.json(parsed);

    } catch (err: any) {
      console.error("Payment Scan Error:", err);
      res.status(500).json({
        error: err.message || "Failed to scan payment image",
        riskLevel: "DANGER",
        voiceReadout: "Sorry, DrishtiPay was unable to verify the screen. Please seek assistance or use extreme caution before entering your PIN.",
        details: ["Technical error occurred during image processing."]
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
        model: "gemini-3.5-flash",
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
