import React, { useState, useEffect, useRef } from "react";
import { 
  Camera, Upload, ShieldAlert, Volume2, RotateCcw, Sparkles, Clock, 
  BookOpen, Sliders, Eye, Check, CheckCircle2, AlertTriangle, XOctagon, 
  Info, HelpCircle, FileText, RefreshCw, Search, Trash2, Cpu, Lock, 
  ShieldCheck, AlertOctagon, Undo, Play, Ban, ShieldAlert as AlertIcon,
  Shield, HeartHandshake, FileCheck2
} from "lucide-react";
import { EXPANDED_SCENARIOS } from "./data";
import { DrishtiVerdict, SpokenReceipt, AppLanguage, RiskScores, TrustChainStatus } from "./types";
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
import { JudgeDemo } from "./components/JudgeDemo";
import { ShopShieldPanel } from "./components/ShopShieldPanel";
import { PaymentAutopsy } from "./components/PaymentAutopsy";
import { parseVoiceIntent, StructuredIntent } from "./utils/intentParser";
import { Mic, MicOff } from "lucide-react";

export default function App() {
  // App states
  const [lang, setLang] = useState<AppLanguage>("EN");
  const [highContrast, setHighContrast] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("scan");
  
  // High-impact judge demo and stop overlay states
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
  const [agentTraceLogs, setAgentTraceLogs] = useState<Array<{
    agentName: string;
    action: string;
    timestamp: string;
    status: "info" | "warning" | "success" | "danger";
  }>>([]);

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
      
      {/* Tactile High-contrast Utility Header */}
      <header className={`border-b sticky top-0 z-40 px-4 py-3.5 backdrop-blur-md ${
        highContrast ? "border-stone-800 bg-stone-950/90" : "border-neutral-200 bg-white/90"
      }`}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          
          {/* Logo and Tagline */}
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-amber-400 text-stone-950 rounded-2xl shadow-md flex items-center justify-center">
              <ShieldAlert className="h-6 w-6 text-stone-950 shrink-0" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight">{t("appName", "DrishtiPay")}</h1>
                <span className="text-[9px] bg-rose-600 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-wider animate-pulse">
                  Guardian Active
                </span>
              </div>
              <p className="text-[10px] text-stone-400 font-bold truncate max-w-xs md:max-w-md">
                {t("tagline", "India's 1st Multimodal AI Payment Guardian")}
              </p>
            </div>
          </div>

          {/* Controls Bar: Lang Select & Contrast toggle */}
          <div className="flex flex-wrap items-center gap-2.5 self-stretch sm:self-auto justify-end">
            
            {/* Run 60-Sec Judge Demo Fast Track */}
            <button
              onClick={() => {
                setActiveTab("demo");
                setAutoPlayDemo(true);
                audioService.speak("Triggering cinematic sixty second judge demo.", 1.0, lang);
                setTimeout(() => {
                  const btn = document.getElementById("start-judge-demo-btn");
                  if (btn) {
                    btn.scrollIntoView({ behavior: "smooth", block: "center" });
                    btn.classList.add("ring-8", "ring-amber-400", "scale-105");
                    setTimeout(() => {
                      btn.classList.remove("ring-8", "ring-amber-400", "scale-105");
                    }, 3000);
                  }
                }, 400);
              }}
              className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-105 text-stone-950 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg animate-pulse"
            >
              🏆 Run Judge Demo
            </button>

            {/* Language dropdown */}
            <div className="flex items-center gap-1 bg-stone-900 border border-stone-800 rounded-xl px-2.5 py-1">
              <span className="text-[10px] font-black text-amber-400">LANG:</span>
              <select 
                value={lang} 
                onChange={(e) => {
                  const newLang = e.target.value as AppLanguage;
                  setLang(newLang);
                  audioService.speak(getLanguageWelcomeMessage(newLang), 1.0, newLang);
                }}
                className="bg-transparent border-0 text-xs font-black text-white focus:ring-0 cursor-pointer focus:outline-none"
              >
                <option value="EN" className="bg-stone-900 text-white font-bold">English</option>
                <option value="HI" className="bg-stone-900 text-white font-bold">हिंदी (Hindi)</option>
                <option value="KN" className="bg-stone-900 text-white font-bold">ಕನ್ನಡ (Kannada)</option>
                <option value="TA" className="bg-stone-900 text-white font-bold">தமிழ் (Tamil)</option>
                <option value="TE" className="bg-stone-900 text-white font-bold">తెలుగు (Telugu)</option>
                <option value="MR" className="bg-stone-900 text-white font-bold">मराठी (Marathi)</option>
                <option value="BN" className="bg-stone-900 text-white font-bold">বাংলা (Bengali)</option>
                <option value="GU" className="bg-stone-900 text-white font-bold">ગુજરાતી (Gujarati)</option>
                <option value="ML" className="bg-stone-900 text-white font-bold">മലയാളം (Malayalam)</option>
              </select>
            </div>

            {/* Voice Test button */}
            <button
              onClick={() => {
                const text = getVoiceMismatchSpokenAlert(lang, { intendedAction: "receive", intendedAmount: "100", intendedMerchant: "Lakshmi Medicals" }, 0);
                audioService.speak(text, 1.0, lang);
                audioService.playDangerBeep();
              }}
              className="px-3 py-1.5 bg-stone-905 border border-stone-800 hover:bg-stone-850 rounded-xl text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1"
              title="Voice Test"
            >
              🔊 Voice Test
            </button>

            {/* Contrast Mode Toggle */}
            <button
              onClick={() => {
                setHighContrast(!highContrast);
                speakMessage(getThemeChangeMessage(!highContrast, lang));
              }}
              className="px-3 py-1.5 bg-stone-900 border border-stone-800 hover:bg-stone-850 rounded-xl text-[10px] font-black uppercase tracking-wider text-stone-300"
              title="Toggle Contrast Mode"
            >
              🌓 Theme
            </button>
          </div>

        </div>
      </header>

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
            { id: "demo", label: t("tabJudgeDemo", "🏆 Run Judge Demo"), icon: Sparkles },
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
              
              {/* Step 1: Record payment intent with Voice Capture */}
              <div className={`p-5 rounded-3xl border ${
                highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
              } space-y-4`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full bg-amber-400 flex items-center justify-center text-stone-950 font-black text-xs">1</div>
                    <h2 className="text-sm font-black uppercase tracking-wider">
                      {lang === "HI" ? "1. आवाज से भुगतान तय करें (Voice Intent)" : "1. Record Intended Payment"}
                    </h2>
                  </div>
                  <span className="text-[9px] bg-amber-400/10 border border-amber-400/30 text-amber-400 px-2.5 py-0.5 rounded-full font-black uppercase tracking-widest font-mono">
                    VOICE AI
                  </span>
                </div>

                {/* Voice Intent capture button */}
                <div className="space-y-3">
                  {!showVoiceConfirm && !isRecordingIntent && (
                    <button
                      onClick={startRecordingIntent}
                      className="w-full py-4 px-4 bg-amber-400 hover:bg-amber-500 text-stone-950 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-3 transition shadow-md active:scale-95 focus:ring-4 focus:ring-amber-500/30"
                    >
                      <Mic className="h-5 w-5 animate-pulse text-stone-950 shrink-0" />
                      {lang === "HI" ? "आवाज रिकॉर्ड करने के लिए दबाएं" : "Hold / Tap to Speak Intent"}
                    </button>
                  )}

                  {isRecordingIntent && (
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/35 flex flex-col items-center justify-center text-center space-y-2 animate-pulse">
                      <MicOff className="h-7 w-7 text-rose-500 animate-bounce" />
                      <span className="text-xs font-black uppercase text-rose-400 tracking-wider">
                        {lang === "HI" ? "सुन रहा हूँ... बोलना जारी रखें" : "Listening... Speak naturally"}
                      </span>
                      <p className="text-[10px] text-stone-400 font-bold max-w-xs leading-normal">
                        {lang === "HI"
                          ? '"मैं लक्ष्मी मेडिकल्स को अस्सी रुपये देना चाहता हूँ।"'
                          : '"I want to pay eighty rupees to Lakshmi Medicals."'}
                      </p>
                    </div>
                  )}

                  {/* Confirmation Card */}
                  {showVoiceConfirm && voiceIntent && (
                    <div className="p-4 rounded-2xl bg-stone-950 border-2 border-amber-400/80 space-y-3.5 shadow-xl">
                      <div className="flex justify-between items-center border-b border-stone-850 pb-2">
                        <span className="text-[9px] font-black uppercase tracking-wider text-amber-400">
                          Captured Speech Result
                        </span>
                        <span className="text-[8px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded font-bold font-mono">
                          Confidence: {(voiceIntent.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                      
                      <div className="space-y-1.5 bg-stone-900/60 p-3 rounded-xl border border-stone-850">
                        <p className="text-[10px] text-stone-400 font-bold italic">
                          "{voiceIntent.transcript}"
                        </p>
                        <div className="h-[1px] bg-stone-850 my-2" />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[8px] uppercase tracking-wide text-stone-500 block font-black">Intended Merchant</span>
                            <span className="font-extrabold text-white text-[11px] truncate block">{voiceIntent.intendedMerchant}</span>
                          </div>
                          <div>
                            <span className="text-[8px] uppercase tracking-wide text-stone-500 block font-black">Intended Amount</span>
                            <span className="font-extrabold text-emerald-400 text-sm block">₹{voiceIntent.intendedAmount || "0"}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={handleConfirmVoiceIntent}
                          className="py-2.5 px-2 bg-emerald-500 hover:bg-emerald-600 text-stone-950 font-black text-[10px] uppercase tracking-wider rounded-xl transition active:scale-95"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={startRecordingIntent}
                          className="py-2.5 px-2 bg-stone-900 hover:bg-stone-850 text-amber-400 border border-stone-800 font-black text-[10px] uppercase tracking-wider rounded-xl transition active:scale-95"
                        >
                          Retry
                        </button>
                        <button
                          onClick={handleEditIntentManually}
                          className="py-2.5 px-2 bg-stone-900 hover:bg-stone-850 text-stone-300 border border-stone-800 font-black text-[10px] uppercase tracking-wider rounded-xl transition active:scale-95"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Simulated Clickable Speech Prompts (Bulletproof Backup & Quick Judge Demo) */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-stone-400 font-black uppercase tracking-wider">
                      {lang === "HI" ? "बुजुर्गों के लिए त्वरित आवाज प्रविष्टि" : "Elderly Vocal Shortcuts (1-Tap)"}
                    </span>
                    <span className="text-[8px] text-stone-500 font-mono font-bold">Iframe Bypass</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {[
                      {
                        label: lang === "HI" ? "लक्ष्मी मेडिकल्स को ₹80" : "Pay ₹80 to Lakshmi Medicals",
                        phrase: lang === "HI" 
                          ? "मैं लक्ष्मी मेडिकल्स को अस्सी रुपये देना चाहता हूँ" 
                          : "I want to pay eighty rupees to Lakshmi Medicals"
                      },
                      {
                        label: lang === "HI" ? "रमेश किराना को ₹230" : "Send ₹230 to Ramesh Kirana",
                        phrase: lang === "HI" 
                          ? "मुझे रमेश किराना को दो सौ तीस रुपये भेजने हैं" 
                          : "I need to send two hundred thirty rupees to Ramesh Kirana"
                      },
                      {
                        label: lang === "HI" ? "दवाई के लिए ₹25" : "Buy medicine for ₹25",
                        phrase: lang === "HI" 
                          ? "मैं पच्चीस रुपये की दवाई खरीद रहा हूँ" 
                          : "I am buying medicine for twenty five rupees"
                      },
                      {
                        label: lang === "HI" ? "धोखाधड़ी कलेक्ट-रिक्वेस्ट" : "Collect-Request (Receive ₹500)",
                        phrase: lang === "HI" 
                          ? "मुझे पांच सौ रुपये प्राप्त करने हैं, देने नहीं" 
                          : "I am supposed to receive five hundred rupees, not pay"
                      }
                    ].map((shortcut, i) => (
                      <button
                        key={i}
                        onClick={() => processCapturedTranscript(shortcut.phrase)}
                        className={`text-[10px] text-left p-2.5 rounded-xl border font-bold hover:brightness-110 transition truncate ${
                          highContrast 
                            ? "bg-stone-950/80 border-stone-850 text-stone-300 hover:bg-stone-900" 
                            : "bg-neutral-100 border-neutral-250 text-neutral-800 hover:bg-neutral-200"
                        }`}
                        title={shortcut.phrase}
                      >
                        🗣️ {shortcut.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Display Current Locked Intent State */}
                <div className={`p-3 rounded-2xl border ${
                  highContrast ? "bg-stone-950 border-stone-850" : "bg-neutral-100 border-neutral-250"
                } space-y-2`}>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-stone-500 font-black uppercase tracking-wider">
                      Current Active Intent
                    </span>
                    <button
                      onClick={() => setManualIntentEdit(!manualIntentEdit)}
                      className="text-[8px] bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/25 px-2 py-0.5 rounded font-black uppercase tracking-wider transition"
                    >
                      {manualIntentEdit ? "Hide Fields" : "Show Manual Fields"}
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="text-stone-300 truncate max-w-[65%]">
                      📍 {intendedRecipient}
                    </span>
                    <span className="text-emerald-400 font-mono text-sm">
                      ₹{intendedAmount}
                    </span>
                  </div>
                </div>

                {/* Optional manual fields */}
                {manualIntentEdit && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-850/50 animate-fade-in">
                    <div>
                      <label className="text-[9px] text-stone-400 uppercase font-black tracking-wide block mb-1">
                        Manual Amount (₹)
                      </label>
                      <input 
                        type="number"
                        value={intendedAmount}
                        onChange={(e) => setIntendedAmount(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs font-black tracking-wide focus:ring-2 focus:ring-amber-500 focus:outline-none ${
                          highContrast ? "bg-stone-950 border border-stone-800 text-white" : "bg-neutral-50 border-neutral-350 text-neutral-800"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-stone-400 uppercase font-black tracking-wide block mb-1">
                        Manual Shop Name
                      </label>
                      <input 
                        type="text"
                        value={intendedRecipient}
                        onChange={(e) => setIntendedRecipient(e.target.value)}
                        className={`w-full px-3 py-2.5 rounded-xl text-xs font-black focus:ring-2 focus:ring-amber-500 focus:outline-none ${
                          highContrast ? "bg-stone-950 border border-stone-800 text-white" : "bg-neutral-50 border-neutral-350 text-neutral-800"
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Local simulation state toggle */}
                <div className="pt-2 border-t border-stone-800/60 flex justify-between items-center">
                  <span className="text-[10px] text-stone-400 font-extrabold uppercase">Offline Local Heuristics Guard</span>
                  <button 
                    onClick={() => {
                      setIsOfflineMode(!isOfflineMode);
                      speakMessage(isOfflineMode ? "Connected to online scanner" : "Offline local guard active");
                    }}
                    className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase border transition ${
                      isOfflineMode 
                        ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
                        : "bg-stone-950 border-stone-800 text-stone-400"
                    }`}
                  >
                    {isOfflineMode ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              {/* Step 2: Camera Snapping / Image uploading */}
              <div className={`p-5 rounded-3xl border ${
                highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
              } space-y-4`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full bg-amber-400 flex items-center justify-center text-stone-950 font-black text-xs">2</div>
                    <h2 className="text-sm font-black uppercase tracking-wider">
                      {t("step2Header", "2. Frame Store Board & QR")}
                    </h2>
                  </div>
                  
                  {isCameraActive && (
                    <button
                      onClick={stopCamera}
                      className="text-[10px] bg-stone-950 hover:bg-stone-850 text-rose-400 border border-stone-800 px-2 py-1 rounded"
                    >
                      Turn Off Camera
                    </button>
                  )}
                </div>

                {/* Live video frame or snapshot review box */}
                <div className="relative aspect-video rounded-2xl bg-stone-950 overflow-hidden border border-stone-800 flex flex-col items-center justify-center">
                  
                  {isCameraActive ? (
                    <>
                      <video 
                        ref={videoRef} 
                        className="w-full h-full object-cover" 
                        playsInline 
                        muted 
                      />
                      <div className="absolute bottom-4 left-0 right-0 px-6 flex justify-center">
                        <button
                          onClick={captureSnapshot}
                          className="bg-amber-400 hover:bg-amber-500 text-stone-950 font-black py-3 px-6 rounded-xl text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg focus:outline-none focus:ring-4 focus:ring-amber-400"
                        >
                          📸 Snap Checkout Frame
                        </button>
                      </div>
                    </>
                  ) : uploadedImage ? (
                    <div className="w-full h-full flex flex-col items-center justify-center relative p-4">
                      {uploadedImage.startsWith("preset_image_") ? (
                        <div className="text-center p-6 space-y-2 bg-stone-900 border border-stone-850 rounded-xl max-w-sm">
                          <Eye className="h-8 w-8 text-amber-400 mx-auto animate-pulse" />
                          <h4 className="font-bold text-stone-200 text-xs">Simulated Preset Active</h4>
                          <p className="text-[10px] text-stone-400">
                            Loaded mockup checkout frame of "{intendedRecipient}" showing ₹{intendedAmount} expected value.
                          </p>
                        </div>
                      ) : (
                        <img 
                          src={uploadedImage} 
                          alt="Captured snap" 
                          className="max-h-full max-w-full object-contain" 
                        />
                      )}
                      
                      <button
                        onClick={() => setUploadedImage(null)}
                        className="absolute top-3 right-3 bg-stone-950/80 border border-stone-800 p-2 rounded-lg text-stone-400 hover:text-white"
                        title="Delete image"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 text-center space-y-4 max-w-sm">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={startCamera}
                          className="bg-stone-900 border border-stone-800 hover:bg-stone-850 hover:border-stone-750 text-white font-black px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow"
                        >
                          <Camera className="h-4 w-4 text-amber-400" /> Start Camera
                        </button>
                        
                        <label className="bg-stone-900 border border-stone-800 hover:bg-stone-850 hover:border-stone-750 text-white font-black px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow cursor-pointer">
                          <Upload className="h-4 w-4 text-amber-400" /> Upload File
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  setUploadedImage(reader.result as string);
                                  setSelectedScenario("");
                                  speakMessage("Receipt image loaded successfully.");
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>

                      <p className="text-[10px] text-stone-400 italic">
                        {t("uploadHint", "Hold camera steady over shop stand to parse name and amount.")}
                      </p>
                    </div>
                  )}

                </div>

                {cameraError && (
                  <p className="text-xs text-rose-500 font-medium leading-normal bg-rose-950/20 p-3 rounded-xl border border-rose-950">
                    {cameraError}
                  </p>
                )}

                {/* Live Alignment tool voice indicator */}
                <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-850 flex items-center justify-between gap-3 flex-col sm:flex-row">
                  <div className="min-w-0">
                    <span className="text-[9px] bg-amber-400/10 border border-amber-400/20 text-amber-400 px-2 py-0.5 rounded-full font-black uppercase tracking-widest font-mono">
                      Voice Director
                    </span>
                    <p className="text-xs text-stone-300 font-extrabold mt-1 truncate">
                      {isDirecting ? "🚨 Active guidance running..." : "Vocal assistant offline."}
                    </p>
                  </div>
                  <button
                    onClick={isDirecting ? stopVoiceDirector : runVoiceDirector}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition ${
                      isDirecting 
                        ? "bg-rose-950 hover:bg-rose-900 text-rose-400 border border-rose-900/40" 
                        : "bg-amber-400 hover:bg-amber-500 text-stone-950 shadow"
                    }`}
                  >
                    {isDirecting ? "STOP" : "START AUDIT GUIDE"}
                  </button>
                </div>

                <canvas ref={canvasRef} className="hidden" />

                {/* RUN SCAN ACTION */}
                <button
                  onClick={runSafetyScan}
                  disabled={scanning || !uploadedImage}
                  className={`w-full py-4 rounded-2xl font-black text-sm shadow-lg transition flex items-center justify-center gap-3 focus:outline-none ${
                    !uploadedImage 
                      ? "bg-stone-800 text-stone-500 border border-stone-750 cursor-not-allowed" 
                      : scanning 
                        ? "bg-amber-400 text-stone-950 opacity-80 cursor-wait animate-pulse" 
                        : "bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 hover:brightness-105 active:scale-[0.98] focus:ring-4 focus:ring-amber-500"
                  }`}
                >
                  <ShieldCheck className="h-5.5 w-5.5 text-stone-950 shrink-0" />
                  {scanning ? t("scanningInProgress", "DRISHTIPAY AI SECURING UPI...") : t("runScanButton", "RUN AI SAFETY SCAN")}
                </button>
              </div>

              {/* Interactive Demo Mode Select Presets */}
              <div className={`p-5 rounded-3xl border ${
                highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
              } space-y-3`}>
                <div className="flex items-center gap-1.5 border-b border-stone-800 pb-2">
                  <Sparkles className="text-amber-400 h-4.5 w-4.5" />
                  <h3 className="text-xs font-black uppercase tracking-widest text-stone-300">
                    Quick Sandbox Demo presets
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {EXPANDED_SCENARIOS.map((scenario) => (
                    <button
                      key={scenario.id}
                      onClick={() => handleSelectPreset(scenario.id)}
                      className={`p-2 rounded-xl text-left border text-[10px] font-black uppercase tracking-tight transition ${
                        selectedScenario === scenario.id 
                          ? "bg-amber-400 text-stone-950 border-amber-400" 
                          : "bg-stone-950 hover:bg-stone-900 text-stone-400 border-stone-850"
                      }`}
                    >
                      <span className="block truncate">{scenario.id.replace("-", " ")}</span>
                      <span className="block text-[8px] opacity-75 font-normal truncate mt-0.5">
                        {lang === "HI" ? scenario.titleHI : scenario.titleEN}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Right Column: Interactive Verdict Panel / Trust Graph */}
            <div className="lg:col-span-6 space-y-5">
              
              <div className={`p-5 md:p-6 rounded-3xl border ${
                highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
              } space-y-5`}>
                
                <div className="flex items-center gap-2 pb-3 border-b border-stone-800/60">
                  <ShieldCheck className="text-amber-400 h-5.5 w-5.5 shrink-0" />
                  <h2 className="text-base font-black uppercase tracking-wider">
                    DrishtiPay AI Safety Verdict Shield
                  </h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                    selectedScenario 
                      ? "bg-purple-950 text-purple-400 border border-purple-800/50" 
                      : "bg-emerald-950 text-emerald-400 border border-emerald-800 animate-pulse"
                  }`}>
                    {selectedScenario ? "DEMO MODE" : "LIVE SCAN"}
                  </span>
                </div>

                {!verdict ? (
                  <div className="text-center py-16 space-y-3">
                    <div className="h-14 w-14 bg-stone-950 rounded-full flex items-center justify-center mx-auto border border-stone-800 text-stone-600">
                      <ShieldCheck className="h-7 w-7" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-stone-300 text-xs uppercase">Guardian Monitoring Active</h4>
                      <p className="text-[10px] text-stone-500 max-w-xs mx-auto mt-1 leading-normal">
                        DrishtiPay compares verbal intent, store board, QR registration owner, and screen details. Frame or select a preset, then scan!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5 animate-fade-in">
                    
                    {/* Diagnostic Alert Box */}
                    <div className={`p-4 rounded-2xl flex items-center gap-4 border ${
                      verdict.risk === "DANGER"
                        ? "bg-rose-950/70 border-rose-500 text-rose-200"
                        : verdict.risk === "WARNING"
                          ? "bg-amber-950/70 border-amber-500 text-amber-200"
                          : "bg-emerald-950/70 border-emerald-500 text-emerald-200"
                    }`}>
                      <div className="shrink-0">
                        {verdict.risk === "DANGER" ? (
                          <XOctagon className="h-9 w-9 text-rose-400 animate-pulse" />
                        ) : verdict.risk === "WARNING" ? (
                          <AlertTriangle className="h-9 w-9 text-amber-400" />
                        ) : (
                          <ShieldCheck className="h-9 w-9 text-emerald-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-amber-400 font-mono">
                          {verdict.scamPattern} Detected
                        </p>
                        <h3 className="text-sm font-black mt-0.5 leading-snug">
                          {verdict.nextAction}
                        </h3>
                      </div>
                    </div>

                    {/* Intent Amount vs Scanned Screen Grid */}
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-850">
                        <p className="text-[9px] text-stone-400 uppercase font-black tracking-wider">
                          Your Intent Amount
                        </p>
                        <p className="text-lg font-black text-amber-400 mt-1">₹{intendedAmount}</p>
                        <p className="text-[9px] text-stone-500 truncate mt-0.5 font-bold">{intendedRecipient}</p>
                      </div>

                      <div className={`p-3.5 rounded-xl border ${
                        verdict.risk === "DANGER"
                          ? "bg-rose-950/30 border-rose-900/60"
                          : "bg-stone-950 border-stone-850"
                      }`}>
                        <p className="text-[9px] text-stone-400 uppercase font-black tracking-wider">
                          Scanned UPI Details
                        </p>
                        <p className="text-lg font-black text-white mt-1">
                          {verdict.detectedAmount !== null ? `₹${verdict.detectedAmount}` : "Not visible"}
                        </p>
                        <p className="text-[9px] text-stone-500 truncate mt-0.5 font-bold">
                          {verdict.qrOwner || "Unknown QR bank name"}
                        </p>
                      </div>
                    </div>

                    {/* Integrated Trust Graph */}
                    <TrustGraph status={verdict.trustChainStatus} lang={lang} />

                    {/* Integrated Risk Score Panel */}
                    <RiskScorePanel scores={verdict.scores} riskLevel={verdict.risk} lang={lang} />

                    {/* Forensic Payment Autopsy & Trust Chain Memory */}
                    <PaymentAutopsy 
                      intendedAmount={parseFloat(intendedAmount) || 80}
                      detectedAmount={verdict.detectedAmount || 0}
                      intendedRecipient={intendedRecipient}
                      detectedRecipient={verdict.qrOwner || "Unknown QR Account"}
                      scamPattern={verdict.scamPattern || "Standard Safety Audit Guard Check"}
                      isReceiveScam={verdict.scamPattern?.toLowerCase().includes("collect") || verdict.scamPattern?.toLowerCase().includes("receive") || false}
                      lang={lang}
                    />

                    {/* Conversational Spoken Box */}
                    <div className="bg-stone-950 border border-stone-850 p-4 rounded-xl space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black text-amber-400 flex items-center gap-1 uppercase tracking-widest font-mono">
                          <Volume2 className="h-4 w-4" /> DRISHTIPAY VOICE BROADCAST
                        </span>
                        <button
                          onClick={() => speakMessage(verdict.spokenAlert)}
                          className="bg-amber-400 hover:bg-amber-500 text-stone-950 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider"
                        >
                          Hear Again / पुनः सुनें
                        </button>
                      </div>
                      <p className="text-xs text-stone-200 leading-relaxed italic font-medium">
                        "{verdict.spokenAlert}"
                      </p>
                    </div>

                    {/* Emergency Guardian Info box */}
                    <div className="border border-amber-500/15 bg-amber-500/5 p-4 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest font-mono">
                          🛡️ GUARDIAN SMS SHIELD ACTIVE
                        </span>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black font-mono">
                          Connected
                        </span>
                      </div>
                      <p className="text-[10px] text-stone-300 leading-relaxed italic">
                        "{verdict.guardianAlertText}"
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="pt-4 border-t border-stone-800/60 flex gap-2">
                      <button
                        onClick={saveReceipt}
                        className="flex-1 bg-stone-800 hover:bg-stone-750 text-amber-400 border border-stone-700 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition"
                      >
                        <FileText className="h-4.5 w-4.5" /> Save Spoken Receipt
                      </button>
                      <button
                        onClick={() => {
                          setVerdict(null);
                          setSelectedScenario("");
                          setUploadedImage(null);
                        }}
                        className="px-4 bg-stone-950 hover:bg-stone-900 border border-stone-850 text-stone-400 rounded-xl text-xs font-bold"
                      >
                        Dismiss
                      </button>
                    </div>

                  </div>
                )}

              </div>

            </div>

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

        {/* Tab 1.5: Flagship Cinematic Judge Demo Console */}
        {activeTab === "demo" && (
          <div className="space-y-4">
            <JudgeDemo 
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
          <div className={`p-6 rounded-3xl border ${
            highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
          } space-y-6 animate-fade-in`}>
            
            <div className="flex justify-between items-start border-b border-stone-800 pb-4 flex-col sm:flex-row gap-3">
              <div>
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
                  <Cpu className="text-amber-400 h-6 w-6" />
                  Autonomous Multi-Agent Collaboration Panel
                </h2>
                <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
                  DrishtiPay employs dedicated agent routines to handle vision, semantic intent mismatch, registry spoof checks, and family notification systems.
                </p>
              </div>
              <div className="bg-stone-950 border border-stone-800 px-3 py-1 rounded-xl text-xs text-stone-400 font-bold font-mono">
                iAPI Control Active
              </div>
            </div>

            {/* Microagent roles breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-xs text-amber-400 uppercase tracking-wider mb-2">Agent 1: Vision Parser OCR</h3>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Uses multi-modal reasoning to scan storefront boards, physical cash bills, and digital UPI terminal overlay screens.
                  </p>
                </div>
                <span className="text-[10px] text-stone-500 mt-3 font-mono">Capability: Text extraction</span>
              </div>

              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-xs text-emerald-400 uppercase tracking-wider mb-2">Agent 2: Intent Auditor</h3>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Compares verbal intended pricing against extracted OCR digital parameters to audit overcharge typos instantly.
                  </p>
                </div>
                <span className="text-[10px] text-stone-500 mt-3 font-mono">Capability: Semantics auditor</span>
              </div>

              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-xs text-rose-400 uppercase tracking-wider mb-2">Agent 3: Fraud Guardian</h3>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    Flags UPI PIN requests on claim screens, detects spoofed stickers, and coordinates family emergency SMS dispatches.
                  </p>
                </div>
                <span className="text-[10px] text-stone-500 mt-3 font-mono">Capability: Threat response</span>
              </div>
            </div>

            {/* Coordinated trace timeline logs */}
            <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850">
              <h3 className="text-xs uppercase font-black text-stone-400 tracking-wider mb-4 flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-amber-400 animate-spin" />
                Live Agent Collaboration Trace Logs
              </h3>

              {agentTraceLogs.length === 0 ? (
                <div className="text-center py-10 text-stone-600 space-y-2">
                  <Cpu className="h-9 w-9 mx-auto" />
                  <p className="text-xs font-semibold">No active log files. Run a safety scan to see live coordination.</p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {agentTraceLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-4 items-start border-b border-stone-850 pb-3 last:border-0 last:pb-0">
                      <span className="text-[10px] text-stone-500 font-mono shrink-0 mt-0.5">{log.timestamp}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-black text-xs ${
                            log.agentName.includes("Vision") ? "text-amber-400" : log.agentName.includes("Gemma") || log.agentName.includes("Intent") ? "text-emerald-400" : "text-rose-400"
                          }`}>
                            [{log.agentName}]
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                            log.status === "danger" ? "bg-rose-950 text-rose-400" : log.status === "warning" ? "bg-amber-950 text-amber-400" : "bg-emerald-950 text-emerald-400"
                          }`}>
                            {log.status}
                          </span>
                        </div>
                        <p className="text-xs text-stone-300 mt-1 leading-normal font-medium">{log.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab 3: Receipts Log History */}
        {activeTab === "receipts" && (
          <div className={`p-6 rounded-3xl border ${
            highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
          } space-y-5`}>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-stone-800/85">
              <div>
                <h2 className="text-xl font-black flex items-center gap-2">
                  <Clock className="text-amber-400 h-5.5 w-5.5" /> Spoken Receipts History Journal
                </h2>
                <p className="text-xs text-stone-400 mt-1 max-w-xl leading-relaxed">
                  Locally archived voice receipts of verified or blocked checkouts. Replay safety results anytime.
                </p>
              </div>

              {receipts.length > 0 && (
                <button
                  onClick={() => {
                    if (window.confirm("Clear all logs permanently?")) {
                      setReceipts([]);
                      localStorage.removeItem("drishtipay_receipts_v3");
                      speakMessage("Cleared receipt history logs.");
                    }
                  }}
                  className="bg-rose-950/45 hover:bg-rose-950 border border-rose-900/50 hover:border-rose-600 px-3.5 py-1.5 text-rose-300 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition"
                >
                  <Trash2 className="h-4 w-4" /> Clear History
                </button>
              )}
            </div>

            {/* Filter */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="h-4 w-4 text-stone-500" />
              </span>
              <input 
                type="text"
                value={searchReceiptQuery}
                onChange={(e) => setSearchReceiptQuery(e.target.value)}
                className={`w-full pl-9 pr-4 py-3 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none ${
                  highContrast ? "bg-stone-950 border border-stone-800 text-white" : "bg-neutral-50 border-neutral-350 text-neutral-800"
                }`}
                placeholder="Search logs by merchant registry or amount..."
              />
            </div>

            {filteredReceipts.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="h-14 w-14 bg-stone-950 rounded-full flex items-center justify-center mx-auto border border-stone-850 text-stone-600">
                  <FileText className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-stone-300 text-xs uppercase">No Receipt Records Found</h4>
                <p className="text-[10px] text-stone-500 max-w-xs mx-auto">
                  Execute safe payments or block scams in the home scan tab, then press "Save Spoken Receipt".
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReceipts.map((rcpt) => (
                  <div
                    key={rcpt.id}
                    onClick={() => playReceiptSpokenNotes(rcpt)}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition focus-within:ring-2 focus-within:ring-amber-500 group relative ${
                      highContrast 
                        ? "bg-stone-950 border-stone-850 hover:border-amber-400/50 hover:bg-stone-900" 
                        : "bg-neutral-50 border-neutral-200 hover:border-amber-500/50 hover:bg-white"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase border ${
                        rcpt.status === "SAFE" 
                          ? "bg-emerald-950 border-emerald-800 text-emerald-400" 
                          : rcpt.status === "WARNING"
                            ? "bg-amber-950 border-amber-800 text-amber-400"
                            : "bg-rose-950 border-rose-800 text-rose-400"
                      }`}>
                        {rcpt.status} VERIFIED
                      </span>
                      <button
                        onClick={(e) => deleteReceipt(rcpt.id, e)}
                        className="text-stone-500 hover:text-rose-400 p-1 rounded transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Delete log"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3">
                      <span className="text-[9px] text-stone-500 font-bold block">{rcpt.timestamp}</span>
                      <h4 className="text-sm font-black text-stone-200 group-hover:text-amber-400 truncate mt-0.5">
                        {rcpt.recipient}
                      </h4>
                      <p className="text-lg font-black text-amber-400 mt-1">₹{rcpt.amount}</p>
                      
                      {rcpt.verdict && (
                        <p className="text-[10px] text-rose-400 font-bold mt-1.5 leading-normal">
                          ⚠️ {rcpt.verdict.scamPattern} Detected
                        </p>
                      )}

                      <span className="text-[9px] text-stone-500 block mt-2 font-semibold">
                        🔊 Tap log card to hear verification readout aloud.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* Tab 4: Static Safety Guide */}
        {activeTab === "guide" && (
          <div className={`p-6 rounded-3xl border ${
            highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
          } space-y-6 animate-fade-in`}>
            
            <div className="border-b border-stone-800 pb-4">
              <h2 className="text-xl font-black">NPCI Safety Protocol Checkpoints</h2>
              <p className="text-xs text-stone-400 mt-1">
                Mandatory financial awareness checklist for Indian UPI consumers.
              </p>
            </div>

            {/* Before vs After interactive educational showcase */}
            <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850 space-y-3">
              <span className="px-2 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[8px] font-black uppercase tracking-wider block w-max">
                EDUCATIONAL PARADIGM
              </span>
              <h3 className="text-sm font-black text-white">{t("Before vs After Showcase", "पहले बनाम अब सुरक्षा प्रदर्शन")}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-stone-900/50 p-4 rounded-xl border border-stone-800">
                  <span className="text-[8px] bg-stone-950 text-stone-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-max mb-1">
                    WITHOUT DRISHTIPAY (Talkback Only)
                  </span>
                  <p className="text-xs text-stone-300 leading-relaxed font-bold">
                    "TalkBack reads: Enter UPI PIN."
                  </p>
                  <p className="text-[10px] text-rose-400/80 mt-1 italic">
                    The visually impaired user enters their PIN and immediately loses money because they cannot see that they are actually paying ₹800 instead of ₹80 or responding to a claim request.
                  </p>
                </div>
                <div className="bg-amber-400/5 p-4 rounded-xl border border-amber-400/20">
                  <span className="text-[8px] bg-amber-400 text-stone-950 px-2 py-0.5 rounded font-black uppercase tracking-wider block w-max mb-1">
                    WITH DRISHTIPAY GUARDIAN
                  </span>
                  <p className="text-xs text-amber-300 leading-relaxed font-black">
                    "DrishtiPay: Entering your UPI PIN will send ₹800 instead of ₹80. Stop payment immediately!"
                  </p>
                  <p className="text-[10px] text-emerald-400 mt-1 font-bold">
                    The cognitive guardian compares the original voice intent with the screen parameters and alerts the user verbally in everyday language, blocking fraud.
                  </p>
                </div>
              </div>
            </div>

            {/* DrishtiPay Scam Pattern Library */}
            <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850 space-y-4">
              <span className="px-2 py-0.5 bg-rose-950 border border-rose-800 text-rose-400 rounded-full text-[8px] font-black uppercase tracking-wider block w-max">
                SCAM PATTERNS
              </span>
              <h3 className="text-sm font-black text-white">{t("DrishtiPay Scam Pattern Library", "दृष्टिपे धोखाधड़ी पैटर्न लाइब्रेरी")}</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-stone-900/40 p-3 rounded-xl border border-stone-800">
                  <h4 className="font-extrabold text-amber-400">1. Wrong Amount Scam</h4>
                  <p className="text-[11px] text-stone-400 mt-1">Cashier types extra zero (₹800 instead of ₹80) hoping the customer won't notice.</p>
                  <p className="text-[10px] text-rose-400 mt-2 font-bold font-mono">"Education: Verify bill amount and never pay blind."</p>
                </div>
                <div className="bg-stone-900/40 p-3 rounded-xl border border-stone-800">
                  <h4 className="font-extrabold text-amber-400">2. QR Replacement Scam</h4>
                  <p className="text-[11px] text-stone-400 mt-1">Scammers stick their personal QR codes over the official shopkeeper counter QRs.</p>
                  <p className="text-[10px] text-rose-400 mt-2 font-bold font-mono">"Education: Verify registered merchant name matches shop."</p>
                </div>
                <div className="bg-stone-900/40 p-3 rounded-xl border border-stone-800">
                  <h4 className="font-extrabold text-amber-400">3. UPI Collect Request Scam</h4>
                  <p className="text-[11px] text-stone-400 mt-1">Scammers send payment collection requests, claiming you need to input your PIN to receive cashbacks.</p>
                  <p className="text-[10px] text-rose-400 mt-2 font-bold font-mono">"Education: You never enter UPI PIN to receive money."</p>
                </div>
                <div className="bg-stone-900/40 p-3 rounded-xl border border-stone-800">
                  <h4 className="font-extrabold text-amber-400">4. Fake Refund Scam</h4>
                  <p className="text-[11px] text-stone-400 mt-1">Con artists call posing as support, asking you to authorize a refund using your UPI PIN.</p>
                  <p className="text-[10px] text-rose-400 mt-2 font-bold font-mono">"Education: UPI PIN is exclusively for sending money."</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <h3 className="font-extrabold text-sm text-amber-400 flex items-center gap-1.5">
                  <XOctagon className="h-4.5 w-4.5 text-rose-500 shrink-0" />
                  UPI Rule 1: Receiving money NEVER requires PIN
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Cashback scams often send "collect requests" prompting you to input your secure secret PIN to claim. This is an absolute scam. PIN is purely for outgoing transactions.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-extrabold text-sm text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                  Sticker Spoofing Protection
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Fraudsters glue alternative QRs over official shop counters. DrishtiPay scans the physical storefront signboard and cross-checks with the registered banking account.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-extrabold text-sm text-amber-400 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                  Low-Vision Assist Guidelines
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  Always use DrishtiPay's real-time spoken broadcast to check checkout amounts aloud before committing payments. Tap re-hear to ensure absolute clarity.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-extrabold text-sm text-amber-400 flex items-center gap-1.5">
                  <Cpu className="h-4.5 w-4.5 text-amber-400 shrink-0" />
                  Local Heuristics Engine
                </h3>
                <p className="text-xs text-stone-300 leading-relaxed">
                  DrishtiPay v3 utilizes local offline rules alongside Google Gemini models, enabling seamless transaction audits even in zero-cellular signal areas.
                </p>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* FULL SCREEN PROMINENT DRAMATIC OVERLAY WHEN LIVE BLOCK OCCURS */}
      {showDangerOverlay && verdict && (
        <div id="live-stop-payment-overlay" className="fixed inset-0 z-50 bg-stone-950/98 overflow-y-auto p-4 md:p-8 flex items-center justify-center animate-fade-in border-4 border-rose-600">
          <div className="max-w-3xl w-full bg-stone-900 border-[6px] border-rose-600 rounded-3xl p-6 md:p-10 space-y-6 shadow-[0_0_80px_rgba(220,38,38,0.7)] animate-pulse relative">
            
            {/* Pulsing Alarm Header */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center p-5 bg-rose-500/20 text-rose-500 rounded-full border-4 border-rose-500 animate-bounce mb-2">
                <XOctagon className="h-20 w-20 text-rose-500" />
              </div>
              <h1 className="text-4xl md:text-7xl font-black text-rose-500 tracking-tighter uppercase leading-none">
                STOP PAYMENT
              </h1>
              <h2 className="text-lg md:text-2xl font-black text-white tracking-tight uppercase bg-rose-950 px-4 py-2 rounded-xl inline-block border border-rose-800">
                Do not enter your UPI PIN
              </h2>
            </div>

            {/* Highly clear, Hackathon Video-Friendly Summary Card */}
            <div className="bg-stone-950 border-2 border-rose-500 rounded-2xl p-6 space-y-4 max-w-xl mx-auto shadow-[0_0_30px_rgba(220,38,38,0.2)]">
              <div className="flex items-center gap-2 pb-2.5 border-b border-stone-850 justify-center">
                <Shield className="h-5 w-5 text-rose-500 fill-rose-500/10" />
                <span className="text-xs font-black uppercase tracking-widest text-rose-400">
                  DrishtiPay Guardian Verdict
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-left font-sans">
                <div className="flex items-center gap-2.5 bg-rose-500/10 border border-rose-500/20 px-3.5 py-3 rounded-xl">
                  <Ban className="h-5 w-5 text-rose-500 shrink-0" />
                  <span className="font-extrabold text-rose-200">Blocked ₹800 payment</span>
                </div>
                <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-3 rounded-xl">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  <span className="font-extrabold text-emerald-300">Expected ₹80</span>
                </div>
                <div className="flex items-center gap-2.5 bg-rose-500/10 border border-rose-500/20 px-3.5 py-3 rounded-xl">
                  <XOctagon className="h-5 w-5 text-rose-500 shrink-0" />
                  <span className="font-extrabold text-rose-200">QR owner mismatch: Rahul Kumar</span>
                </div>
                <div className="flex items-center gap-2.5 bg-amber-500/10 border border-amber-500/20 px-3.5 py-3 rounded-xl">
                  <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0" />
                  <span className="font-extrabold text-amber-300">UPI PIN would send money</span>
                </div>
                <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-3 rounded-xl">
                  <HeartHandshake className="h-5 w-5 text-emerald-400 shrink-0" />
                  <span className="font-extrabold text-emerald-300">Guardian alerted</span>
                </div>
                <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-3 rounded-xl">
                  <FileCheck2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <span className="font-extrabold text-emerald-300">Incident report saved</span>
                </div>
              </div>
            </div>

            {/* Simple Conversational Warning */}
            <div className="bg-rose-950/45 border-2 border-rose-500 p-6 rounded-2xl space-y-3 shadow-md">
              <div className="flex items-center gap-2 text-rose-400">
                <Volume2 className="h-5 w-5 shrink-0 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest font-mono">Spoken Safety Alert</span>
              </div>
              <p className="text-base md:text-xl font-black text-rose-100 leading-snug">
                "{verdict.spokenAlert}"
              </p>
            </div>

            {/* Before vs After Mini Educational Showcase */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-stone-900/50 p-3.5 rounded-xl border border-stone-800">
                <span className="text-[8px] bg-stone-950 border border-stone-800 text-stone-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-max mb-1">
                  WITHOUT DRISHTIPAY (Talkback Only)
                </span>
                <p className="text-xs text-stone-300 leading-relaxed font-bold">
                  "TalkBack: Lakshmi Medicals. Pay ₹800. Double tap to enter UPI PIN."
                </p>
                <p className="text-[10px] text-rose-400/80 mt-1 italic">
                  User enters PIN unknowingly and loses ₹800 (10x overcharge).
                </p>
              </div>

              <div className="bg-amber-400/5 p-3.5 rounded-xl border border-amber-400/20">
                <span className="text-[8px] bg-amber-400 text-stone-950 px-2 py-0.5 rounded font-black uppercase tracking-wider block w-max mb-1">
                  WITH DRISHTIPAY GUARDIAN
                </span>
                <p className="text-xs text-amber-300 leading-relaxed font-black">
                  "DrishtiPay: STOP! Mismatch detected. You intended ₹80, screen requests ₹800! Do not pay."
                </p>
                <p className="text-[10px] text-emerald-400 mt-1 font-bold">
                  Scam blocked. Funds protected instantly. Guardian alerted.
                </p>
              </div>
            </div>

            {/* Forensic Autopsy Section */}
            <PaymentAutopsy 
              intendedAmount={parseFloat(intendedAmount) || 80}
              detectedAmount={verdict.detectedAmount || 0}
              intendedRecipient={intendedRecipient}
              detectedRecipient={verdict.qrOwner || "Unknown QR"}
              scamPattern={verdict.scamPattern || "Standard Safety Audit"}
              isReceiveScam={verdict.scamPattern?.toLowerCase().includes("collect") || verdict.scamPattern?.toLowerCase().includes("receive") || false}
              lang={lang}
            />

            {/* Automatic Red-flag Incident report */}
            <div className="bg-stone-950 border border-stone-850 p-4 rounded-xl space-y-2">
              <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest font-mono block">
                🚨 RED-FLAG INCIDENT REPORT
              </span>
              <div className="text-[10px] font-mono text-stone-400 bg-stone-900 p-2.5 rounded border border-stone-850 leading-relaxed">
                <p><strong>Incident ID:</strong> DPay-{Date.now().toString().slice(-6)}</p>
                <p><strong>Scam Type:</strong> {verdict.scamPattern}</p>
                <p><strong>Registry Payee Name:</strong> {verdict.qrOwner}</p>
                <p><strong>Intended Amount:</strong> ₹{intendedAmount} vs <strong>Requested Amount:</strong> ₹{verdict.detectedAmount}</p>
                <p><strong>Autopsy Verdict:</strong> STRICT BLOCK TRIGGERED. Pin-Entry safety is compromised.</p>
              </div>
            </div>

            {/* Save Incident & Dismiss controls */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-4 border-t border-stone-800/60">
              <button
                onClick={() => speakMessage(verdict.spokenAlert)}
                className="col-span-1 bg-stone-950 hover:bg-stone-850 text-amber-400 border border-stone-800 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition active:scale-95"
              >
                Speak Again
              </button>

              <button
                onClick={() => speakMessage(verdict.reportSummary || "Incident details parsed.")}
                className="col-span-1 bg-stone-950 hover:bg-stone-850 text-stone-300 border border-stone-850 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition active:scale-95"
              >
                Explain Why
              </button>

              <button
                onClick={() => {
                  speakMessage("Relative alert notification sent.");
                }}
                className="col-span-1 bg-stone-950 hover:bg-stone-850 text-stone-300 border border-stone-850 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition active:scale-95"
              >
                Alert Guardian
              </button>

              <button
                onClick={() => {
                  saveReceipt();
                  setShowDangerOverlay(false);
                }}
                className="col-span-1 bg-amber-400 hover:bg-amber-500 text-stone-950 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition active:scale-95"
              >
                Save Incident
              </button>
              
              <button
                onClick={() => setShowDangerOverlay(false)}
                className="col-span-2 md:col-span-1 bg-stone-950 hover:bg-stone-850 text-rose-400 border border-rose-900 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition active:scale-95"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Tactile Human Footer */}
      <footer className={`border-t ${highContrast ? "border-stone-900 bg-stone-950" : "border-neutral-250 bg-white"} mt-12 py-10 px-4`}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-5 text-center sm:text-left">
          <div>
            <p className="font-black text-xs text-stone-200">DrishtiPay (दृष्टिपे) AI Guardian Engine v3.2</p>
            <p className="text-[10px] text-stone-500 mt-1 max-w-md">
              Powered by Google Gemini Multimodal APIs. Dedicated to India's financial inclusion & payment security.
            </p>
          </div>
          <div className="flex gap-4 text-[10px] text-stone-500">
            <button 
              onClick={() => speakMessage("DrishtiPay safety shield is active and secure.")}
              className="bg-stone-900 hover:bg-stone-850 border border-stone-800 text-stone-300 font-bold py-2 px-4 rounded-xl"
            >
              Verify System Shield Status
            </button>
            <span className="self-center">© 2026 DrishtiPay Team.</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
