import { AppLanguage } from "../types";

export interface StructuredIntent {
  intendedAction: "send" | "receive" | "unknown";
  intendedAmount: string;
  intendedMerchant: string;
  purchaseContext: string;
  confidence: number;
  transcript: string;
}

// Map spoken number words to numeric strings for various languages
const NUMBER_WORDS_MAP: Record<string, string> = {
  // English
  "eighty": "80",
  "twenty five": "25",
  "twenty-five": "25",
  "twenty": "20",
  "thirty": "30",
  "two hundred thirty": "230",
  "two hundred and thirty": "230",
  "five hundred": "500",
  "one hundred twenty": "120",
  "one hundred and twenty": "120",
  "ten": "10",
  "fifty": "50",
  "eight hundred": "800",
  "eighty rupees": "80",
  "eighty rs": "80",

  // Hindi
  "अस्सी": "80",
  "पच्चीस": "25",
  "दो सौ तीस": "230",
  "पांच सौ": "500",
  "एक सौ बीस": "120",
  "अस्सी रुपये": "80",

  // Kannada
  "ಎಂಭತ್ತು": "80",
  "ಇಪ್ಪತ್ತೈದು": "25",
  "ಎರಡು ನೂರ ಮೂವತ್ತು": "230",
  "ಐದು ನೂರು": "500",
  "ನೂರ ಇಪ್ಪತ್ತು": "120",

  // Tamil
  "எண்பது": "80",
  "இருபத்தி ஐந்து": "25",
  "இருநூற்று முப்பது": "230",
  "ஐந்நூறு": "500",
  "நூற்றிருபது": "120",

  // Telugu
  "ఎనభై": "80",
  "ఇరవై ఐదు": "25",
  "రెండు వందల ముప్పై": "230",
  "ఐదు వందలు": "500",
  "నూట ఇరవై": "120",

  // Marathi
  "ऐंशी": "80",
  "पंचवीस": "25",
  "दोनशे तीस": "230",
  "पाचशे": "500",
  "एकशे वीस": "120",

  // Malayalam
  "എൺപത്": "80",
  "ഇരുപത്തിയഞ്ച്": "25",
  "ഇരുന്നൂറ്റി മുപ്പത്": "230",
  "അഞ്ഞൂറ്": "500",
  "നൂറ്റിയിരുപത്": "120"
};

// Known merchants list to match against speech transcriptions
const KNOWN_MERCHANTS = [
  "Lakshmi Medicals",
  "लक्ष्मी मेडिकल्स",
  "ಲಕ್ಷ್ಮಿ ಮೆಡಿಕಲ್ಸ್",
  "லக்ஷ்மி மெடிகல்ஸ்",
  "ലക്ഷ്മി മെഡിക്കൽസ്",
  "ಲಕ್ಷ್ಮಿ ಮೆಡಿಕಲ್ಸ್ಗೆ",
  "Ramesh Kirana",
  "रमेश किराना",
  "రమేష్ కిరాణా",
  "രമേഷ് കിരാന",
  "Chai Tapri",
  "चाय टपरी",
  "ಚಹಾ ಟಪ್ರಿ",
  "Verma Groceries",
  "वर्मा ग्रोसरीज",
  "ವರ್ಮಾ ಗ್ರೋಸರೀಸ್",
  "Lakshmi",
  "Ramesh",
  "Verma",
  "Chai",
  "Shopkeeper",
  "reward",
  "cashback"
];

// Helper to normalize Indian language spelling / script to standard English names for checking
export function normalizeMerchantName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("lakshmi") || lower.includes("लक्ष्मी") || lower.includes("ಲಕ್ಷ್ಮಿ") || lower.includes("லக்ஷ்மி") || lower.includes("ലക്ഷ്മി")) {
    return "Lakshmi Medicals";
  }
  if (lower.includes("ramesh") || lower.includes("रमेश") || lower.includes("ರಮೇಶ್") || lower.includes("രമേഷ്")) {
    return "Ramesh Kirana";
  }
  if (lower.includes("verma") || lower.includes("वर्मा") || lower.includes("ವರ್ಮಾ")) {
    return "Verma Groceries";
  }
  if (lower.includes("chai") || lower.includes("चाय") || lower.includes("ಚಹಾ")) {
    return "Chai Tapri";
  }
  return name;
}

export function parseVoiceIntent(text: string, lang: AppLanguage): StructuredIntent {
  const cleanText = text.trim();
  const lowerText = cleanText.toLowerCase();

  // 1. Detect Action (Send vs Receive)
  let intendedAction: "send" | "receive" | "unknown" = "send"; // default is send for security
  
  const receiveKeywords = [
    "receive", "get", "claim", "refund", "not pay", "supposed to receive",
    "मिलने", "पाने", "रिसीव", "प्राप्त", "ಪಡೆಯಲು", "ಬರಬೇಕು", "பெற", "வர வேண்டும்",
    "పొందాలి", "రావాలి", "मिळायचे", "जमा", "ലഭിക്കണം", "കിട്ടണം"
  ];

  const sendKeywords = [
    "pay", "send", "give", "buy", "cost", "purchase", "buying",
    "देने", "भुगतान", "दिए", "चुकाना", "पे करना", "ಕೊಡಬೇಕು", "ಪಾವತಿಸಬೇಕು", "ಕಳುಹಿಸಬೇಕು",
    "செலுத்த", "கொடுக்க", "அனுப்ப", "చెల్లించాలి", "పంపాలి", "ఇవ్వాలి", "द्यायचे", "पाठवायचे",
    "നൽകണം", "കൊടുക്കണം", "അയക്കണം"
  ];

  const hasReceive = receiveKeywords.some(kw => lowerText.includes(kw));
  const hasSend = sendKeywords.some(kw => lowerText.includes(kw));

  if (hasReceive && !hasSend) {
    intendedAction = "receive";
  } else if (hasSend) {
    intendedAction = "send";
  } else if (hasReceive && hasSend) {
    // If user says "supposed to receive, not pay", it contains both but receive is intended
    if (lowerText.includes("not pay") || lowerText.includes("receive")) {
      intendedAction = "receive";
    }
  }

  // 2. Extract Amount
  let intendedAmount = "";
  
  // First check for raw digits in the speech
  const digitRegex = /(?:₹|rs\.?|rupees|रुपये)?\s*(\d+)/gi;
  let match;
  const digitsFound: string[] = [];
  while ((match = digitRegex.exec(cleanText)) !== null) {
    if (match[1]) {
      digitsFound.push(match[1]);
    }
  }

  if (digitsFound.length > 0) {
    // Take the first or most likely digit
    intendedAmount = digitsFound[0];
  } else {
    // Check against spelled words map
    for (const [word, val] of Object.entries(NUMBER_WORDS_MAP)) {
      if (lowerText.includes(word)) {
        intendedAmount = val;
        break;
      }
    }
  }

  // 3. Extract Merchant Name
  let intendedMerchant = "Unknown Merchant";
  for (const merchant of KNOWN_MERCHANTS) {
    if (lowerText.includes(merchant.toLowerCase())) {
      intendedMerchant = normalizeMerchantName(merchant);
      break;
    }
  }

  if (intendedMerchant === "Unknown Merchant" && intendedAction === "receive") {
    intendedMerchant = "Cashback Reward";
  }

  // 4. Extract Purchase Context
  let purchaseContext = "general shopping";
  if (lowerText.includes("medicine") || lowerText.includes("paracetamol") || lowerText.includes("ದವಾ") || lowerText.includes("मसाला") || lowerText.includes("दवाई") || lowerText.includes("மருந்து")) {
    purchaseContext = "medicine";
  } else if (lowerText.includes("tea") || lowerText.includes("chai") || lowerText.includes("चाय") || lowerText.includes("ಟೀ")) {
    purchaseContext = "tea";
  } else if (lowerText.includes("kirana") || lowerText.includes("grocery") || lowerText.includes("किराना") || lowerText.includes("ಕಿರಾಣಿ")) {
    purchaseContext = "groceries";
  }

  // 5. Determine Confidence
  let confidence = 0.5; // default moderate
  if (cleanText.length > 10) {
    confidence = 0.85;
    if (intendedAmount && intendedMerchant !== "Unknown Merchant") {
      confidence = 0.94;
    }
  }
  
  // Handle case where text is extremely short or doesn't have essential details
  if (!intendedAmount) {
    confidence = 0.3;
  }

  return {
    intendedAction,
    intendedAmount,
    intendedMerchant,
    purchaseContext,
    confidence,
    transcript: cleanText
  };
}
