export type RiskLevel = "SAFE" | "WARNING" | "DANGER";

export interface TrustChainStatus {
  intentOk: boolean;
  userTypedOk?: boolean;
  shopOk: boolean;
  qrOk: boolean;
  amountOk: boolean;
  pinOk: boolean;
  guardianConnected: boolean;
}

export interface RiskScores {
  amountRisk: number;      // 0 to 100
  merchantRisk: number;    // 0 to 100
  pinRisk: number;         // 0 to 100
  scamRisk: number;        // 0 to 100
  confidenceRisk: number;  // 0 to 100
}

export interface DrishtiVerdict {
  risk: RiskLevel;
  paymentIntent: string;
  expectedAmount: number;
  detectedAmount: number | null;
  merchantName: string;
  qrOwner: string;
  trustChainStatus: TrustChainStatus;
  scamPattern: string;
  spokenAlert: string;
  nextAction: string;
  confidence: number;      // 0 to 100
  guardianAlertText: string;
  reportSummary: string;
  scores: RiskScores;
}

export interface LocalizedVerdict {
  riskLabel: string;
  headline: string;
  spokenAlert: string;
  simpleExplanation: string;
  nextAction: string;
  confidenceText: string;
  guardianAlertText: string;
  reportSummary: string;
}

export interface SpokenReceipt {
  id: string;
  timestamp: string;
  recipient: string;
  amount: number;
  status: RiskLevel;
  receiptNotes: string;
  verdict?: DrishtiVerdict;
}

// Supported languages for localization and safety readouts
export type AppLanguage = "EN" | "HI" | "KN" | "TA" | "TE" | "MR" | "BN" | "GU" | "ML";

export interface MultilingualResult {
  risk: RiskLevel;
  paymentIntent: string;
  expectedAmount: number;
  detectedAmount: number | null;
  merchantName: string;
  qrOwner: string;
  trustChainStatus: TrustChainStatus;
  scamPattern: string;
  confidence: number;
  scores: RiskScores;

  // English version
  spokenAlertEN: string;
  nextActionEN: string;
  guardianAlertTextEN: string;
  reportSummaryEN: string;

  // Hindi version (हिंदी)
  spokenAlertHI: string;
  nextActionHI: string;
  guardianAlertTextHI: string;
  reportSummaryHI: string;

  // Kannada version (ಕನ್ನಡ)
  spokenAlertKN: string;
  nextActionKN: string;
  guardianAlertTextKN: string;
  reportSummaryKN: string;

  // Tamil version (தமிழ்)
  spokenAlertTA?: string;
  nextActionTA?: string;
  guardianAlertTextTA?: string;
  reportSummaryTA?: string;

  // Telugu version (తెలుగు)
  spokenAlertTE?: string;
  nextActionTE?: string;
  guardianAlertTextTE?: string;
  reportSummaryTE?: string;

  // Marathi version (मराठी)
  spokenAlertMR?: string;
  nextActionMR?: string;
  guardianAlertTextMR?: string;
  reportSummaryMR?: string;

  // Bengali version (বাংলা)
  spokenAlertBN?: string;
  nextActionBN?: string;
  guardianAlertTextBN?: string;
  reportSummaryBN?: string;

  // Gujarati version (ગુજરાતી)
  spokenAlertGU?: string;
  nextActionGU?: string;
  guardianAlertTextGU?: string;
  reportSummaryGU?: string;

  // Malayalam version (മലയാളം)
  spokenAlertML?: string;
  nextActionML?: string;
  guardianAlertTextML?: string;
  reportSummaryML?: string;
}

export interface DemoScenario {
  id: string;
  titleEN: string;
  titleHI: string;
  titleKN: string;
  titleTA: string;
  titleTE: string;
  titleMR: string;
  titleBN: string;
  titleGU: string;
  titleML: string;
  descriptionEN: string;
  descriptionHI: string;
  descriptionKN: string;
  descriptionTA: string;
  descriptionTE: string;
  descriptionMR: string;
  descriptionBN: string;
  descriptionGU: string;
  descriptionML: string;
  intendedAmount: number;
  intendedRecipient: string;
  imageUrl: string;
  mockResult: MultilingualResult;
}

// One entry in the multi-agent reasoning trace
export interface AgentTraceLog {
  agentName: string;
  action: string;
  timestamp: string;
  status: "info" | "warning" | "success" | "danger";
}
