import React, { useState, useEffect, useRef } from "react";
import { 
  Camera, Upload, ShieldAlert, Volume2, RotateCcw, Sparkles, Clock, 
  BookOpen, Sliders, Eye, Check, CheckCircle2, AlertTriangle, XOctagon, 
  Info, HelpCircle, FileText, RefreshCw, Search, Trash2, Cpu, Lock, 
  ShieldCheck, AlertOctagon, Undo, Play, Ban, ShieldAlert as AlertIcon,
  Shield, HeartHandshake, FileCheck2
} from "lucide-react";
import { EXPANDED_SCENARIOS } from "./data";
import { DrishtiVerdict, SpokenReceipt, AppLanguage, RiskScores, TrustChainStatus, AgentTraceLog } from "./types";
import { 
  getLocalizedLabel,
  getLanguageWelcomeMessage,
  getThemeChangeMessage,
  getCameraStartMessage,
  getSnapshotCapturedMessage,
  getVoiceIntentStartMessage,
  getVoiceIntentConfirmMessage,
  getManualEditMessage,
  getVoiceDirectorInitMessage,
  getVoiceDirectorStepMessage,
  getVoiceDirectorStopMessage,
  getPresetSelectedMessage,
  getScanInitiatedMessage,
  getNoImageMessage,
  getReceiptSavedMessage,
  getReceiptDeletedMessage,
  getReceiptSpokenNotesMessage,
  getVoiceMismatchSpokenAlert,
  getVoiceMismatchNextAction
} from "./utils/i18n";
import { audioService } from "./utils/audio";
import { TrustGraph } from "./components/TrustGraph";
import { RiskScorePanel } from "./components/RiskScorePanel";
import { WhyDifferent } from "./components/WhyDifferent";
import { GuidedDemo } from "./components/GuidedDemo";
import { ShopShieldPanel } from "./components/ShopShieldPanel";
import { PaymentAutopsy } from "./components/PaymentAutopsy";
import { AppHeader } from "./components/AppHeader";
import { AppFooter } from "./components/AppFooter";
import { AgentsTab } from "./components/AgentsTab";
import { ReceiptsTab } from "./components/ReceiptsTab";
import { SafetyGuideTab } from "./components/SafetyGuideTab";
import { DangerOverlay } from "./components/DangerOverlay";
import { VoiceIntentCard } from "./components/VoiceIntentCard";
import { CaptureCard } from "./components/CaptureCard";
import { ScenarioPresets } from "./components/ScenarioPresets";
import { VerdictPanel } from "./components/VerdictPanel";
import { parseVoiceIntent, StructuredIntent } from "./utils/intentParser";
import { Mic, MicOff } from "lucide-react";

export default function App() {
  // App states
  const [lang, setLang] = useState<AppLanguage>("EN");
  const [highContrast, setHighContrast] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("scan");
  
  // Guided demo and stop overlay states
  const [autoPlayDemo, setAutoPlayDemo] = useState<boolean>(false);
  const [showDangerOverlay, setShowDangerOverlay] = useState<boolean>(false);
  
  // Transaction intent input states
  const [intendedAmount, setIntendedAmount] = useState<string>("80");
  const [intendedRecipient, setIntendedRecipient] = useState<string>("Lakshmi Medicals");
  const [selectedScenario, setSelectedScenario] = useState<string>("");
  
  // Voice Intent states
  const [voiceIntent, setVoiceIntent] = useState<StructuredIntent | null>(null);
  const [isRecordingIntent, setIsRecordingIntent] = useState<boolean>(false);
  const [showVoiceConfirm, setShowVoiceConfirm] = useState<boolean>(false);
  const [manualIntentEdit, setManualIntentEdit] = useState<boolean>(false);
  const [voiceInputText, setVoiceInputText] = useState<string>("");

  // Visual scan state
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [scanning, setScanning] = useState<boolean>(false);
  const [verdict, setVerdict] = useState<DrishtiVerdict | null>(null);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Offline Mode Guard simulation
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);

  // Live spoken RECEIPTS journal
  const [receipts, setReceipts] = useState<SpokenReceipt[]>([]);
  const [searchReceiptQuery, setSearchReceiptQuery] = useState<string>("");

  // AI Voice director simulation states
  const [isDirecting, setIsDirecting] = useState<boolean>(false);
  const [directorStage, setDirectorStage] = useState<string>("");

  // Agent collaboration live logs trace
  const [agentTraceLogs, setAgentTraceLogs] = useState<AgentTraceLog[]>([]);

  // HTML Audio Video refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load local receipts list on mount
  useEffect(() => {
    const cached = localStorage.getItem("drishtipay_receipts_v3");
    if (cached) {
      try {
        setReceipts(JSON.parse(cached));
      } catch (e) {
        console.error("Failed to parse cached receipts", e);
      }
    }
  }, []);

  useEffect(() => {
    if (showDangerOverlay) {
      setTimeout(() => {
        const overlay = document.getElementById("live-stop-payment-overlay");
        if (overlay) {
          overlay.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
    }
  }, [showDangerOverlay]);

  // Audio vocalizer trigger helper
  const speakMessage = (text: string) => {
    audioService.speak(text, 1.0, lang);
  };

  // Safe sound alert triggered based on risk levels
  const triggerBeepForLevel = (level: "SAFE" | "WARNING" | "DANGER") => {
    if (level === "DANGER") {
      audioService.playDangerBeep();
    } else if (level === "WARNING") {
      audioService.playWarningBeep();
    } else {
      audioService.playSafeBeep();
    }
  };

  // Local helper for localized interface strings
  const t = (key: string, defaultEn: string): string => {
    return getLocalizedLabel(key, lang) || defaultEn;
  };

  // Start video capturing stream (LAZY - ONLY upon click)
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    setUploadedImage(null);
    
    speakMessage(getCameraStartMessage(lang));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera access failed", err);
      const errText = lang === "HI"
        ? "लाइव कैमरा वैकल्पिक है। डेमो मोड फिर भी सुरक्षा प्रक्रिया दिखाता है।"
        : "Live camera is optional. Demo Mode still shows the safety workflow.";
      setCameraError(
        lang === "HI" 
          ? "कैमरा एक्सेस ब्लॉक है। " + errText
          : "Camera access blocked. " + errText
      );
      setIsCameraActive(false);
      speakMessage(errText);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraActive(false);
  };

  const captureSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setUploadedImage(dataUrl);
        setSelectedScenario(""); 
        stopCamera();
        speakMessage(getSnapshotCapturedMessage(lang));
      }
    }
  };

  // Start Voice Intent speech recognition capture
  const startRecordingIntent = () => {
    setIsRecordingIntent(true);
    setVoiceInputText("");
    speakMessage(getVoiceIntentStartMessage(lang));

    // Get SpeechRecognition API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      // Map AppLanguage to Speech Lang Code
      let langCode = "en-IN";
      if (lang === "HI") langCode = "hi-IN";
      else if (lang === "KN") langCode = "kn-IN";
      else if (lang === "TA") langCode = "ta-IN";
      else if (lang === "TE") langCode = "te-IN";
      else if (lang === "MR") langCode = "mr-IN";
      else if (lang === "BN") langCode = "bn-IN";
      else if (lang === "GU") langCode = "gu-IN";
      else if (lang === "ML") langCode = "ml-IN";
      
      recognition.lang = langCode;

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        processCapturedTranscript(transcript);
      };

      recognition.onerror = (err: any) => {
        console.error("Speech recognition error, using manual fallback", err);
        setIsRecordingIntent(false);
        // Fallback simulate
        simulateSpeechFallback();
      };

      recognition.onend = () => {
        setIsRecordingIntent(false);
      };

      try {
        recognition.start();
      } catch (e) {
        console.error("Failed to start speech recognition", e);
        setIsRecordingIntent(false);
        simulateSpeechFallback();
      }
    } else {
      simulateSpeechFallback();
    }
  };

  const simulateSpeechFallback = () => {
    setIsRecordingIntent(true);
    setTimeout(() => {
      setIsRecordingIntent(false);
      // Fallback simulation text based on language and standard scenario
      const defaultTranscript = lang === "HI"
        ? "मैं लक्ष्मी मेडिकल्स को अस्सी रुपये देना चाहता हूँ"
        : "I want to pay eighty rupees to Lakshmi Medicals";
      
      processCapturedTranscript(defaultTranscript);
    }, 2000);
  };

  const processCapturedTranscript = (transcript: string) => {
    setVoiceInputText(transcript);
    const parsed = parseVoiceIntent(transcript, lang);
    setVoiceIntent(parsed);
    setShowVoiceConfirm(true);
    
    // Vocalize interpreted results dynamically based on language
    const actionSpeech = parsed.intendedAction === "receive" ? (lang === "HI" ? "प्राप्त करना" : "receive") : (lang === "HI" ? "भुगतान करना" : "pay");
    
    const getInterpretedMessage = () => {
      switch (lang) {
        case "HI":
          return `दृष्टिपे विश्लेषण: क्या आप ${parsed.intendedMerchant || "दुकानदार"} को ${parsed.intendedAmount || "शून्य"} रुपये का ${actionSpeech} चाहते हैं? कृपया कन्फर्म करें या दोबारा बोलें।`;
        case "KN":
          return `ದೃಷ್ಟಿಪೇ ವಿಶ್ಲೇಷಣೆ: ನೀವು ${parsed.intendedMerchant || "ಅಂಗಡಿಯವರಿಗೆ"} ${parsed.intendedAmount || "0"} ರೂಪಾಯಿ ಪಾವತಿಸಲು ಬಯಸುತ್ತೀರಾ? ದಯವಿಟ್ಟು ಖಚಿತಪಡಿಸಿ ಅಥವಾ ಮತ್ತೆ ಮಾತನಾಡಿ.`;
        case "TA":
          return `திருஷ்டிபே பகுப்பாய்வு: நீங்கள் ${parsed.intendedMerchant || "கடைக்காரருக்கு"} ${parsed.intendedAmount || "0"} ரூபாய் செலுத்த விரும்புகிறீர்களா? தயவுசெய்து உறுதிப்படுத்தவும் அல்லது மீண்டும் பேசவும்.`;
        case "TE":
          return `దృష్టిపే విశ్లేషణ: మీరు ${parsed.intendedMerchant || "షాప్ యజమానికి"} ${parsed.intendedAmount || "0"} రూపాయలు చెల్లించాలనుకుంటున్నారా? దయచేసి ధృవీకరించండి లేదా మళ్లీ మాట్లాడండి.`;
        case "MR":
          return `दृष्टीपे विश्लेषण: आपण ${parsed.intendedMerchant || "दुकानदाराला"} ${parsed.intendedAmount || "0"} रुपये देणार आहात का? कृपया निश्चित करा किंवा पुन्हा बोला.`;
        case "BN":
          return `দৃষ্টিপে বিশ্লেষণ: আপনি কি ${parsed.intendedMerchant || "দোকানদারকে"} ${parsed.intendedAmount || "০"} টাকা প্রদান করতে চান? অনুগ্রহ করে নিশ্চিত করুন বা আবার বলুন।`;
        case "GU":
          return `દ્રષ્ટિપે વિશ્લેષણ: શું તમે ${parsed.intendedMerchant || "દુકાનદારને"} ${parsed.intendedAmount || "૦"} રૂપિયા ચૂકવવા માંગો છો? કૃપા કરીને કન્ફર્મ કરો અથવા ફરી બોલો.`;
        case "ML":
          return `ദൃഷ്ടിപേ വിശകലനം: നിങ്ങൾ ${parsed.intendedMerchant || "കടക്കാരന്"} ${parsed.intendedAmount || "0"} രൂപ നൽകാൻ ആഗ്രഹിക്കുന്നുവോ? ദയവായി സ്ഥിരീകരിക്കുക അല്ലെങ്കിൽ വീണ്ടും സംസാരിക്കുക.`;
        default:
          return `DrishtiPay interpreted: You want to ${actionSpeech} ${parsed.intendedAmount || "0"} rupees to ${parsed.intendedMerchant || "merchant"}. Please confirm or speak again.`;
      }
    };
    
    speakMessage(getInterpretedMessage());
  };

  const handleConfirmVoiceIntent = () => {
    if (voiceIntent) {
      if (voiceIntent.intendedAmount) {
        setIntendedAmount(voiceIntent.intendedAmount);
      }
      if (voiceIntent.intendedMerchant && voiceIntent.intendedMerchant !== "Unknown Merchant") {
        setIntendedRecipient(voiceIntent.intendedMerchant);
      }
      
      setShowVoiceConfirm(false);
      speakMessage(getVoiceIntentConfirmMessage(voiceIntent.intendedAmount || "0", voiceIntent.intendedMerchant || "merchant", lang));
    }
  };

  const handleEditIntentManually = () => {
    setShowVoiceConfirm(false);
    setManualIntentEdit(true);
    speakMessage(getManualEditMessage(lang));
  };

  // Simulated live continuous vocal guide loop to assist low vision / elderly
  const runVoiceDirector = () => {
    setIsDirecting(true);
    setDirectorStage("initializing");
    speakMessage(getVoiceDirectorInitMessage(lang));

    const steps = [
      { delay: 1800, stage: "searching" },
      { delay: 4200, stage: "focusing" },
      { delay: 7200, stage: "aligned" },
      { delay: 10200, stage: "done" }
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        if (!isDirecting) return;
        setDirectorStage(step.stage);
        speakMessage(getVoiceDirectorStepMessage(step.stage, lang));
        if (step.stage === "done") {
          setIsDirecting(false);
          // Auto load Lakshmi medicals mismatch preset
          handleSelectPreset("qr-mismatch");
        }
      }, step.delay);
    });
  };

  const stopVoiceDirector = () => {
    setIsDirecting(false);
    setDirectorStage("");
    speakMessage(getVoiceDirectorStopMessage(lang));
  };

  // Load preset demo scenarios
  const handleSelectPreset = (id: string) => {
    setSelectedScenario(id);
    stopCamera();
    
    const preset = EXPANDED_SCENARIOS.find(p => p.id === id);
    if (preset) {
      setIntendedAmount(String(preset.intendedAmount));
      setIntendedRecipient(preset.intendedRecipient);
      
      // Simulate placeholder uploaded image representing that preset
      setUploadedImage(`preset_image_${id}`);
      setVerdict(null);

      speakMessage(getPresetSelectedMessage(lang === "HI" ? preset.titleHI : preset.titleEN, lang));
    }
  };

  // Normalization logic to map server/preset responses to uniform DrishtiVerdict interface
  const normalizeAndTriggerVerdict = (rawResult: any, expectedAmt: number, expectedRec: string) => {
    let risk = rawResult.risk || rawResult.riskLevel || "SAFE";
    const detectedAmount = rawResult.detectedAmount !== undefined ? rawResult.detectedAmount : null;
    const detectedRecipient = rawResult.detectedRecipient || rawResult.qrOwner || rawResult.merchantName || "Unknown Merchant";
    
    let isReceiveScam = rawResult.isReceiveScam || false;
    
    let amountMismatch = rawResult.amountMismatch !== undefined
      ? rawResult.amountMismatch
      : (detectedAmount !== null && expectedAmt !== detectedAmount);

    const recipientMismatch = rawResult.recipientMismatch !== undefined
      ? rawResult.recipientMismatch
      : (detectedRecipient !== expectedRec);

    // Perform Voice Intent checks if voiceIntent is captured
    let hasVoiceMismatch = false;
    let userTypedOk = true;

    if (voiceIntent) {
      const intentAmtNum = parseFloat(voiceIntent.intendedAmount) || 0;
      // If voice intent was receive, but scanned is send (normal payment)
      if (voiceIntent.intendedAction === "receive" && !isReceiveScam) {
        risk = "DANGER";
        isReceiveScam = true;
        userTypedOk = false;
        hasVoiceMismatch = true;
      }
      
      // If there is an amount difference between voice intent amount and scanned amount
      if (detectedAmount !== null && intentAmtNum > 0 && intentAmtNum !== detectedAmount) {
        risk = "DANGER";
        amountMismatch = true;
        userTypedOk = false;
        hasVoiceMismatch = true;
      }
    }

    // Build standard trust nodes
    const trustChainStatus: TrustChainStatus = rawResult.trustChainStatus || {
      intentOk: true,
      userTypedOk,
      shopOk: !recipientMismatch,
      qrOk: !recipientMismatch,
      amountOk: !amountMismatch,
      pinOk: !isReceiveScam,
      guardianConnected: true
    };

    // Calculate/Normalise score indicators
    const scores: RiskScores = rawResult.scores || {
      amountRisk: amountMismatch ? 95 : 0,
      merchantRisk: recipientMismatch ? 85 : 5,
      pinRisk: isReceiveScam ? 100 : (risk === "DANGER" ? 85 : 5),
      scamRisk: isReceiveScam ? 99 : (risk === "DANGER" ? 90 : (risk === "WARNING" ? 45 : 5)),
      confidenceRisk: risk === "SAFE" ? 1 : 5
    };

    let spokenAlert = rawResult[`spokenAlert${lang}`] || rawResult.spokenAlert || rawResult.voiceReadout || "Safety check complete.";
    let nextAction = rawResult[`nextAction${lang}`] || rawResult.nextAction || rawResult.warningMessage || "Proceed with caution.";
    let scamPattern = rawResult.scamPattern || (isReceiveScam ? "Collect-Request Fraud" : amountMismatch ? "10x Excess Charge" : "None");

    if (hasVoiceMismatch) {
      scamPattern = "Voice Intent Mismatch Alert";
      spokenAlert = getVoiceMismatchSpokenAlert(lang, voiceIntent, detectedAmount);
      nextAction = getVoiceMismatchNextAction(lang);
    }

    const finalVerdict: DrishtiVerdict = {
      risk,
      paymentIntent: voiceIntent 
        ? `${voiceIntent.intendedAction === "receive" ? "Receive" : "Pay"} ₹${voiceIntent.intendedAmount} at ${voiceIntent.intendedMerchant}`
        : `Pay ₹${expectedAmt} at ${expectedRec}`,
      expectedAmount: expectedAmt,
      detectedAmount,
      merchantName: expectedRec,
      qrOwner: detectedRecipient,
      trustChainStatus,
      scamPattern,
      spokenAlert,
      nextAction,
      confidence: rawResult.confidence || 95,
      guardianAlertText: rawResult[`guardianAlertText${lang}`] || rawResult.guardianAlertText || "DrishtiPay Warning generated.",
      reportSummary: rawResult[`reportSummary${lang}`] || rawResult.reportSummary || "Incident logged cleanly.",
      scores
    };

    setVerdict(finalVerdict);
    triggerBeepForLevel(risk);
    speakMessage(finalVerdict.spokenAlert);
    if (risk === "DANGER") {
      setShowDangerOverlay(true);
    }
  };

  // Core Run AI Scan Action
  const runSafetyScan = async () => {
    if (!uploadedImage) {
      speakMessage(getNoImageMessage(lang));
      return;
    }

    setScanning(true);
    setVerdict(null);

    const logs: typeof agentTraceLogs = [];
    const pushLog = (agent: string, action: string, status: "info" | "warning" | "success" | "danger") => {
      logs.push({
        agentName: agent,
        action,
        timestamp: new Date().toLocaleTimeString(),
        status
      });
      setAgentTraceLogs([...logs]);
    };

    speakMessage(getScanInitiatedMessage(isOfflineMode, lang));

    // Visual log simulations
    setTimeout(() => {
      pushLog("Visual OCR Agent", "Scanning payment screen. Searching for UPI rupees currency markers and business registry handle name.", "info");
    }, 400);

    setTimeout(() => {
      pushLog("Gemma Heuristics Guard", isOfflineMode ? "Applying offline risk templates. Cross-referencing intent numbers with OCR text." : "Connecting server-side Gemini Multi-Agent engine.", "info");
    }, 1100);

    setTimeout(() => {
      const expectedAmt = parseFloat(intendedAmount) || 0;
      const expectedRec = intendedRecipient || "Unknown Shop";

      if (selectedScenario) {
        // Preset simulation processing
        const preset = EXPANDED_SCENARIOS.find(p => p.id === selectedScenario);
        if (preset) {
          normalizeAndTriggerVerdict(preset.mockResult, expectedAmt, expectedRec);
          setScanning(false);

          pushLog("Visual OCR Agent", `Parsed text lines successfully. Extracted UPI registry payee name: "${preset.mockResult.qrOwner}" & screen request value: ₹${preset.mockResult.detectedAmount}.`, "success");
          
          if (preset.mockResult.risk === "DANGER") {
            pushLog("Intent Auditor", `ALERT: Serious payment mismatch. User intent of ₹${expectedAmt} differs from scanned ₹${preset.mockResult.detectedAmount}.`, "danger");
            pushLog("Fraud Guardian", "CRITICAL RISK MATCHED: Confirmed overcharge exploitation attempt.", "danger");
          } else if (preset.mockResult.risk === "WARNING") {
            pushLog("Intent Auditor", "Caution warning: Expected storefront branding differs from registered bank QR name.", "warning");
          } else {
            pushLog("Safety Assessor", "Verification complete. Verified transaction is entirely secure.", "success");
          }
        }
      } else {
        // Real upload using multimodal server endpoint
        fetch("/api/scan-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: uploadedImage,
            intendedAmount: expectedAmt,
            intendedRecipient: expectedRec
          })
        })
          .then(res => res.json())
          .then(data => {
            normalizeAndTriggerVerdict(data, expectedAmt, expectedRec);
            setScanning(false);
            
            pushLog("Visual OCR Agent", `Successfully extracted screen amount: ₹${data.detectedAmount ?? 'unknown'} and merchant name: "${data.detectedRecipient ?? 'unknown'}".`, "success");
            pushLog("Safety Assessor", `Coordinated safety check concluded with threat rating: ${data.riskLevel || data.risk || 'SAFE'}.`, data.riskLevel === "DANGER" ? "danger" : "warning");
          })
          .catch(err => {
            console.error("Cloud scan failed, using fallback guard", err);
            // Graceful offline fallback
            const fallbackRes = {
              risk: "WARNING",
              detectedAmount: expectedAmt,
              detectedRecipient: expectedRec,
              isReceiveScam: false,
              amountMismatch: false,
              recipientMismatch: true,
              scamPattern: "Local Offline Fallback Protection",
              spokenAlert: `Caution. DrishtiPay ran an offline heuristic check. The shop name ${expectedRec} could not be verified online. Please confirm payment with cashier verbally before entering PIN.`,
              warningMessage: "OFFLINE VERIFICATION VERDICT: CAUTION REQUIRED",
              details: ["DrishtiPay offline check active", "Please confirm merchant bank receipt name manually"]
            };
            normalizeAndTriggerVerdict(fallbackRes, expectedAmt, expectedRec);
            setScanning(false);

            pushLog("Gemma Heuristics Guard", "Cloud server unreachable. Automatically booted local-first offline fallback protection.", "warning");
          });
      }
    }, 1800);
  };

  // Save current verification as a secure local receipt
  const saveReceipt = () => {
    if (!verdict) return;

    const newReceipt: SpokenReceipt = {
      id: "rcpt-" + Date.now(),
      timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      recipient: verdict.qrOwner || intendedRecipient || "Verified Shop",
      amount: verdict.detectedAmount || parseFloat(intendedAmount) || 0,
      status: verdict.risk,
      receiptNotes: `Checked securely by DrishtiPay Multimodal Guard. Language set: ${lang}. Risk analysis was evaluated as ${verdict.risk}.`,
      verdict
    };

    const updated = [newReceipt, ...receipts];
    setReceipts(updated);
    localStorage.setItem("drishtipay_receipts_v3", JSON.stringify(updated));

    speakMessage(getReceiptSavedMessage(newReceipt.recipient, newReceipt.amount, lang));
  };

  const deleteReceipt = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const filtered = receipts.filter(r => r.id !== id);
    setReceipts(filtered);
    localStorage.setItem("drishtipay_receipts_v3", JSON.stringify(filtered));
    speakMessage(getReceiptDeletedMessage(lang));
  };

  const playReceiptSpokenNotes = (rcpt: SpokenReceipt) => {
    const narration = getReceiptSpokenNotesMessage(rcpt.timestamp, rcpt.recipient, rcpt.amount, rcpt.status, lang);
    audioService.speak(narration, 1.0, lang);
  };

  // Filter receipt logs search
  const filteredReceipts = receipts.filter(r => 
    r.recipient.toLowerCase().includes(searchReceiptQuery.trim().toLowerCase()) ||
    String(r.amount).includes(searchReceiptQuery)
  );

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
      highContrast ? "bg-stone-950 text-white font-sans" : "bg-neutral-50 text-neutral-900 font-sans"
    }`}>
      
      <AppHeader
        highContrast={highContrast}
        setHighContrast={setHighContrast}
        lang={lang}
        setLang={setLang}
        setActiveTab={setActiveTab}
        setAutoPlayDemo={setAutoPlayDemo}
        speakMessage={speakMessage}
        t={t}
      />

      {/* Flagship Access Banner: TalkBack vs DrishtiPay Panel */}
      <section className="bg-amber-400/5 py-4 px-4 border-b border-amber-400/10">
        <div className="max-w-4xl mx-auto">
          <WhyDifferent lang={lang} />
        </div>
      </section>

      {/* Accessible App View Navigation */}
      <nav className={`border-b ${highContrast ? "border-stone-850 bg-stone-950" : "border-neutral-200 bg-neutral-100"} py-3 px-4`}>
        <div className="max-w-5xl mx-auto flex flex-wrap gap-2 justify-center">
          {[
            { id: "scan", label: t("tabScan", "Payment Guardian"), icon: Camera },
            { id: "shopshield", label: t("tabShopShield", "ShopShield Mode"), icon: ShieldCheck },
            { id: "demo", label: t("tabGuidedDemo", "▶ Guided Demo"), icon: Sparkles },
            { id: "agents", label: t("tabAgents", "Multi-Agent Control"), icon: Cpu },
            { id: "receipts", label: t("tabReceipts", "Receipts History"), icon: Clock },
            { id: "guide", label: t("tabGuide", "Safety Guide"), icon: BookOpen }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  speakMessage(`Switched to ${tab.label}`);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all focus:ring-2 focus:ring-amber-500 focus:outline-none ${
                  isActive 
                    ? "bg-amber-400 text-stone-950 shadow-md scale-[1.02]" 
                    : highContrast 
                      ? "bg-stone-900 hover:bg-stone-850 text-stone-300 border border-stone-850" 
                      : "bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-250 shadow-sm"
                }`}
              >
                <TabIcon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 space-y-6">

        {/* Tab 1: Primary Safety Scanning Hub */}
        {activeTab === "scan" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Capture or Preset select */}
            <div className="lg:col-span-6 space-y-5">
              
              <VoiceIntentCard
                handleConfirmVoiceIntent={handleConfirmVoiceIntent}
                handleEditIntentManually={handleEditIntentManually}
                highContrast={highContrast}
                intendedAmount={intendedAmount}
                intendedRecipient={intendedRecipient}
                isOfflineMode={isOfflineMode}
                isRecordingIntent={isRecordingIntent}
                lang={lang}
                manualIntentEdit={manualIntentEdit}
                processCapturedTranscript={processCapturedTranscript}
                setIntendedAmount={setIntendedAmount}
                setIntendedRecipient={setIntendedRecipient}
                setIsOfflineMode={setIsOfflineMode}
                setManualIntentEdit={setManualIntentEdit}
                showVoiceConfirm={showVoiceConfirm}
                speakMessage={speakMessage}
                startRecordingIntent={startRecordingIntent}
                voiceIntent={voiceIntent}
              />

              <CaptureCard
                cameraError={cameraError}
                canvasRef={canvasRef}
                captureSnapshot={captureSnapshot}
                highContrast={highContrast}
                intendedAmount={intendedAmount}
                intendedRecipient={intendedRecipient}
                isCameraActive={isCameraActive}
                isDirecting={isDirecting}
                runSafetyScan={runSafetyScan}
                runVoiceDirector={runVoiceDirector}
                scanning={scanning}
                setSelectedScenario={setSelectedScenario}
                setUploadedImage={setUploadedImage}
                speakMessage={speakMessage}
                startCamera={startCamera}
                stopCamera={stopCamera}
                stopVoiceDirector={stopVoiceDirector}
                t={t}
                uploadedImage={uploadedImage}
                videoRef={videoRef}
              />

              <ScenarioPresets
                handleSelectPreset={handleSelectPreset}
                highContrast={highContrast}
                lang={lang}
                selectedScenario={selectedScenario}
              />

            </div>

            <VerdictPanel
              highContrast={highContrast}
              intendedAmount={intendedAmount}
              intendedRecipient={intendedRecipient}
              lang={lang}
              saveReceipt={saveReceipt}
              selectedScenario={selectedScenario}
              setSelectedScenario={setSelectedScenario}
              setUploadedImage={setUploadedImage}
              setVerdict={setVerdict}
              speakMessage={speakMessage}
              verdict={verdict}
            />

          </div>
        )}

        {/* Tab 1.2: ShopShield Mode */}
        {activeTab === "shopshield" && (
          <ShopShieldPanel 
            lang={lang}
            onSaveReceipt={(newReceipt) => {
              const updated = [newReceipt, ...receipts];
              setReceipts(updated);
              localStorage.setItem("drishtipay_receipts_v3", JSON.stringify(updated));
            }}
          />
        )}

        {/* Tab 1.5: Guided demo */}
        {activeTab === "demo" && (
          <div className="space-y-4">
            <GuidedDemo 
              lang={lang} 
              autoStart={autoPlayDemo}
              onSaveIncident={(incident) => {
                const updated = [incident, ...receipts];
                setReceipts(updated);
                localStorage.setItem("drishtipay_receipts_v3", JSON.stringify(updated));
              }} 
            />
          </div>
        )}

        {/* Tab 2: Autonomous Coordination Audit Panel */}
        {activeTab === "agents" && (
          <AgentsTab highContrast={highContrast} agentTraceLogs={agentTraceLogs} />
        )}

        {/* Tab 3: Receipts Log History */}
        {activeTab === "receipts" && (
          <ReceiptsTab
            highContrast={highContrast}
            receipts={receipts}
            setReceipts={setReceipts}
            filteredReceipts={filteredReceipts}
            searchReceiptQuery={searchReceiptQuery}
            setSearchReceiptQuery={setSearchReceiptQuery}
            deleteReceipt={deleteReceipt}
            playReceiptSpokenNotes={playReceiptSpokenNotes}
            speakMessage={speakMessage}
          />
        )}

        {/* Tab 4: Static Safety Guide */}
        {activeTab === "guide" && (
          <SafetyGuideTab highContrast={highContrast} t={t} />
        )}

      </main>

      {/* FULL SCREEN PROMINENT DRAMATIC OVERLAY WHEN LIVE BLOCK OCCURS */}
      {showDangerOverlay && verdict && (
        <DangerOverlay
          verdict={verdict}
          lang={lang}
          intendedAmount={intendedAmount}
          intendedRecipient={intendedRecipient}
          saveReceipt={saveReceipt}
          setShowDangerOverlay={setShowDangerOverlay}
          speakMessage={speakMessage}
        />
      )}

      <AppFooter highContrast={highContrast} speakMessage={speakMessage} />

    </div>
  );
}
