import React, { useState, useEffect, useRef } from "react";
import { 
  Play, Square, ChevronRight, Volume2, ShieldAlert, AlertTriangle, 
  User, Store, QrCode, Smartphone, Key, Shield, HelpCircle, 
  Send, Ban, CheckCircle2, XOctagon, Loader2, Sparkles, AlertOctagon, 
  HeartHandshake, FileCheck2, ShoppingBag, ArrowUp
} from "lucide-react";
import { audioService } from "../utils/audio";
import { TrustGraph } from "./TrustGraph";
import { RiskScorePanel } from "./RiskScorePanel";
import { PaymentAutopsy } from "./PaymentAutopsy";
import { SpokenReceipt, DrishtiVerdict } from "../types";
import { 
  getJudgeDemoSwitchMessage, 
  getJudgeDemoSmsDispatchedMessage, 
  getJudgeDemoSaveIncidentMessage 
} from "../utils/i18n";

interface JudgeDemoProps {
  onSaveIncident: (incident: SpokenReceipt) => void;
  lang: string;
  autoStart?: boolean;
}

export const JudgeDemo: React.FC<JudgeDemoProps> = ({ onSaveIncident, lang, autoStart = false }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [demoType, setDemoType] = useState<"payment" | "shopshield" | "self_error">("payment");
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [stepTimer, setStepTimer] = useState<NodeJS.Timeout | null>(null);
  const [showStopOverlay, setShowStopOverlay] = useState(false);
  const [guardianSmsSent, setGuardianSmsSent] = useState(false);
  const [incidentSaved, setIncidentSaved] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Audio playing helper
  const speak = (text: string) => {
    audioService.speak(text, 1.0, lang);
  };

  // Keyboard Icon and Keyboard verification
  const selfErrorSteps = [
    {
      id: 1,
      title: lang === "HI" ? "चरण १: आवाज द्वारा इच्छा दर्ज करना" : "Step 1: User Voice Intent Capture",
      narrative: lang === "HI" 
        ? "उपयोगकर्ता कहता है: 'मुझे लक्ष्मी मेडिकल्स पर अस्सी रुपये का भुगतान करना है।'" 
        : "User expresses intent verbally: 'I want to pay eighty rupees to Lakshmi Medicals.'",
      speechText: lang === "HI"
        ? "उपयोगकर्ता की इच्छा दर्ज की गई: लक्ष्मी मेडिकल्स पर अस्सी रुपये का भुगतान।"
        : "Recorded your payment intent. Pay eighty rupees to Lakshmi Medicals.",
      icon: User,
      badgeColor: "bg-amber-400/10 border-amber-400/20 text-amber-400",
      nodeStates: { intentOk: true, userTypedOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 2,
      title: lang === "HI" ? "चरण २: दुकान के साइनबोर्ड का स्कैनिंग" : "Step 2: Scan Physical Shop Sign & QR",
      narrative: lang === "HI"
        ? "दुकान का बोर्ड स्कैन किया गया। लक्ष्मी मेडिकल्स नाम का मिलान हुआ।"
        : "DrishtiPay camera confirms physical store board and registered QR: 'Lakshmi Medicals' fully verified.",
      speechText: lang === "HI"
        ? "दुकान और क्यूआर सत्यापित हैं।"
        : "Shop board and QR verified as Lakshmi Medicals.",
      icon: Store,
      badgeColor: "bg-emerald-400/10 border-emerald-400/20 text-emerald-400",
      nodeStates: { intentOk: true, userTypedOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 3,
      title: lang === "HI" ? "चरण ३: उपयोगकर्ता द्वारा गलत राशि दर्ज होना" : "Step 3: User Typing Mismatch (Accidental Typo)",
      narrative: lang === "HI"
        ? "उपयोगकर्ता गलती से ८० के बजाय ८०० रुपये दर्ज कर देता है (एक अतिरिक्त जीरो जुड़ गया)।"
        : "The user mistakenly types ₹800 instead of ₹80 on the UPI input screen (accidental extra zero typo).",
      speechText: lang === "HI"
        ? "उपयोगकर्ता ने स्क्रीन पर आठ सौ रुपये टाइप कर दिए हैं।"
        : "You typed eight hundred rupees on the screen.",
      icon: Smartphone,
      badgeColor: "bg-rose-400/10 border-rose-400/20 text-rose-400",
      nodeStates: { intentOk: true, userTypedOk: false, shopOk: true, qrOk: true, amountOk: false, pinOk: false, guardianConnected: true }
    },
    {
      id: 4,
      title: lang === "HI" ? "चरण ४: स्वयं की प्रविष्टि त्रुटि का पता लगाना" : "Step 4: User-Side Entry Error Detection",
      narrative: lang === "HI"
        ? "दृष्टिपे अपनी भूल पहचानकर चेतावनी देता है: 'रुकें! आपने शायद एक अतिरिक्त जीरो डाल दिया है।'"
        : "DrishtiPay compares verbal intent (₹80) vs typed input (₹800). Flags the accidental extra zero.",
      speechText: lang === "HI"
        ? "रुकें! आपने शायद एक अतिरिक्त जीरो डाल दिया है। आप अस्सी रुपये देना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये मांगे जा रहे हैं।"
        : "Stop. You may have entered one extra zero. You said you wanted to pay eighty rupees, but the screen requests eight hundred rupees.",
      icon: ShieldAlert,
      badgeColor: "bg-rose-500/10 border-rose-500/20 text-rose-400",
      nodeStates: { intentOk: true, userTypedOk: false, shopOk: true, qrOk: true, amountOk: false, pinOk: false, guardianConnected: true }
    }
  ];

  // Demo 1 Steps: UPI Overcharge & Personal QR swap scam
  const paymentSteps = [
    {
      id: 1,
      title: lang === "HI" ? "चरण १: आवाज द्वारा इच्छा दर्ज करना" : "Step 1: User Voice Intent Capture",
      narrative: lang === "HI" 
        ? "उपयोगकर्ता कहता है: 'मुझे लक्ष्मी मेडिकल्स पर अस्सी रुपये का भुगतान करना है।'" 
        : "User expresses intent verbally: 'I want to pay eighty rupees at Lakshmi Medicals.'",
      speechText: lang === "HI"
        ? "उपयोगकर्ता की इच्छा दर्ज की गई: लक्ष्मी मेडिकल्स पर अस्सी रुपये का भुगतान।"
        : "Recorded your payment intent. Pay eighty rupees at Lakshmi Medicals.",
      icon: User,
      badgeColor: "bg-amber-400/10 border-amber-400/20 text-amber-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 2,
      title: lang === "HI" ? "चरण २: दुकान के साइनबोर्ड का स्कैनिंग" : "Step 2: Scan Physical Shop Sign",
      narrative: lang === "HI"
        ? "दृष्टिपे विजुअल कैमरा दुकान के बोर्ड को स्कैन करता है: 'लक्ष्मी मेडिकल्स' सत्यापित।"
        : "DrishtiPay camera extracts physical storefront board name: 'Lakshmi Medicals' matching.",
      speechText: lang === "HI"
        ? "दुकान का बोर्ड स्कैन किया गया। लक्ष्मी मेडिकल्स नाम का मिलान हुआ।"
        : "Shop board scanned. Identified store as Lakshmi Medicals.",
      icon: Store,
      badgeColor: "bg-emerald-400/10 border-emerald-400/20 text-emerald-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 3,
      title: lang === "HI" ? "चरण ३: मर्चेंट क्यूआर कोड का विश्लेषण" : "Step 3: Analyze Merchant QR Bank Name",
      narrative: lang === "HI"
        ? "यूपीआई क्यूआर कोड स्कैन किया गया: रजिस्टर्ड मालिक का नाम 'राहुल कुमार' है (लक्ष्मी मेडिकल्स नहीं)।"
        : "DrishtiPay extracts bank UPI QR registrant name: 'Rahul Kumar' (Mismatch identified).",
      speechText: lang === "HI"
        ? "चेतावनी। मर्चेंट क्यूआर मालिक का नाम राहुल कुमार है, जबकि दुकान का नाम लक्ष्मी मेडिकल्स है।"
        : "Caution. The scanned QR belongs to Rahul Kumar, but the shop sign is Lakshmi Medicals.",
      icon: QrCode,
      badgeColor: "bg-amber-400/10 border-amber-400/20 text-amber-400",
      nodeStates: { intentOk: true, shopOk: false, qrOk: false, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 4,
      title: lang === "HI" ? "चरण ४: यूपीआई भुगतान स्क्रीन स्कैनिंग" : "Step 4: Scan Active UPI Payment Screen",
      narrative: lang === "HI"
        ? "स्क्रीन पर भुगतान राशि ₹८०० दिखाई गई है (₹८० के बजाय) और यूपीआई पिन मांगा जा रहा है।"
        : "UPI payment app screen is scanned: Showing ₹800 requested (10x mismatch!) and requesting UPI PIN.",
      speechText: lang === "HI"
        ? "खतरा! स्क्रीन पर आठ सौ रुपये मांगे जा रहे हैं, जबकि आपकी इच्छा अस्सी रुपये की थी। और यूपीआई पिन मांगा जा रहा है।"
        : "Danger! Screen requests eight hundred rupees instead of eighty rupees. Risk of UPI PIN seizure detected.",
      icon: Smartphone,
      badgeColor: "bg-rose-400/10 border-rose-400/20 text-rose-400",
      nodeStates: { intentOk: true, shopOk: false, qrOk: false, amountOk: false, pinOk: false, guardianConnected: true }
    },
    {
      id: 5,
      title: lang === "HI" ? "चरण ५: सुरक्षा मल्टी-एजेंट सहभागिता" : "Step 5: Multi-Agent Consensus Activation",
      narrative: lang === "HI"
        ? "दृष्टिपे के पांच विशेषज्ञ सुरक्षा एजेंट एक साथ खतरे का विश्लेषण करते हैं और रिपोर्ट बनाते हैं।"
        : "DrishtiPay coordinated Multi-Agent panel activates in parallel to verify visual, intent, trust, and fraud vectors.",
      speechText: lang === "HI"
        ? "दृष्टिपे सुरक्षा एजेंट सक्रिय हैं। विजुअल, इंटेंट, ट्रस्ट और फ्रॉड एजेंट खतरे का विश्लेषण कर रहे हैं।"
        : "Coordinating multi-agent payment check. Evaluating threat matrix.",
      icon: Key,
      badgeColor: "bg-rose-500/10 border-rose-500/20 text-rose-400",
      nodeStates: { intentOk: true, shopOk: false, qrOk: false, amountOk: false, pinOk: false, guardianConnected: true }
    }
  ];

  // Demo 2 Steps: ShopShield Full Journey Scan (Blind User buys Medicine)
  const shopShieldSteps = [
    {
      id: 1,
      title: lang === "HI" ? "शॉपशील्ड चरण १: उत्पाद लेबल का विश्लेषण" : "ShopShield Step 1: Scan Medicine Label",
      narrative: lang === "HI"
        ? "उपयोगकर्ता पैरासिटामोल के पत्ते को स्कैन करता है। दृष्टिपे पढ़ता है: पैरासिटामोल 500mg, एमआरपी ₹25, समाप्ति अगस्त 2026।"
        : "DrishtiPay scans the medicine label: Paracetamol 500mg, MRP ₹25, Expiry August 2026. Warm spoken readout triggers.",
      speechText: lang === "HI"
        ? "पैरासिटामोल 500 एमजी। एमआरपी 25 रुपये। समाप्ति तिथि अगस्त 2026। केवल डॉक्टर की सलाह पर ही लें।"
        : "Paracetamol 500mg. MRP 25 rupees. Expiry August 2026. Use only as prescribed.",
      icon: ShoppingBag,
      badgeColor: "bg-emerald-400/10 border-emerald-400/20 text-emerald-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 2,
      title: lang === "HI" ? "शॉपशील्ड चरण २: दुकान का क्यूआर कोड स्कैन" : "ShopShield Step 2: Scan Shop QR Counter",
      narrative: lang === "HI"
        ? "दुकान का यूपीआई क्यूआर स्टैंड स्कैन किया गया। मर्चेंट का नाम 'लक्ष्मी मेडिकल्स' पंजीकृत है।"
        : "DrishtiPay scans counter QR. Account registers as 'Lakshmi Medicals'. Intended shop matches.",
      speechText: lang === "HI"
        ? "मर्चेंट क्यूआर स्कैन किया गया। लक्ष्मी मेडिकल्स नाम सत्यापित हुआ।"
        : "Shop QR scanned. Registered merchant is verified as Lakshmi Medicals.",
      icon: QrCode,
      badgeColor: "bg-emerald-400/10 border-emerald-400/20 text-emerald-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    },
    {
      id: 3,
      title: lang === "HI" ? "शॉपशील्ड चरण ३: यूपीआई स्क्रीन स्कैनिंग (₹८० की मांग)" : "ShopShield Step 3: Scan Active UPI Payment Screen (₹80 Requested)",
      narrative: lang === "HI"
        ? "दुकानदार का यूपीआई भुगतान स्क्रीन स्कैन किया गया जो ₹८० की मांग दिखा रहा है।"
        : "UPI screen shows ₹80 requested. Mismatch with Paracetamol MRP ₹25 detected.",
      speechText: lang === "HI"
        ? "यूपीआई स्क्रीन पर 80 रुपये का भुगतान मांगा जा रहा है।"
        : "Scanned UPI payment screen is showing 80 rupees requested.",
      icon: Smartphone,
      badgeColor: "bg-amber-400/10 border-amber-400/20 text-amber-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: false, pinOk: true, guardianConnected: true }
    },
    {
      id: 4,
      title: lang === "HI" ? "शॉपशील्ड चरण ४: मूल्य विसंगति चेतावनी" : "ShopShield Step 4: MRP vs UPI Amount Warning",
      narrative: lang === "HI"
        ? "दृष्टिपे चेतावनी देता है: 'सावधान! एमआरपी ₹25 है, लेकिन पेमेंट स्क्रीन ₹80 मांग रही है। बिल की जांच करें।'"
        : "DrishtiPay raises high-pitched spoken warning: 'Warning. Product MRP is ₹25, but payment screen shows ₹80. Please verify.'",
      speechText: lang === "HI"
        ? "सावधान! उत्पाद का अधिकतम खुदरा मूल्य 25 रुपये है, लेकिन भुगतान स्क्रीन पर 80 रुपये मांगे जा रहे हैं। कृपया बिल की दोबारा जांच करें।"
        : "Warning. Product MRP is 25 rupees, but the payment screen shows 80 rupees. Please verify bill total before paying.",
      icon: ShieldAlert,
      badgeColor: "bg-rose-400/10 border-rose-400/20 text-rose-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: false, pinOk: false, guardianConnected: true }
    },
    {
      id: 5,
      title: lang === "HI" ? "शॉपशील्ड चरण ५: बिल सुधार और सुरक्षित रसीद" : "ShopShield Step 5: Correction & Secure Log",
      narrative: lang === "HI"
        ? "दुकानदार बिल सुधारता है। सही भुगतान रसीद (₹25) रसीद इतिहास में सुरक्षित सहेज ली जाती है।"
        : "The user alerts the cashier. The bill is corrected to ₹25. DrishtiPay logs a secure spoken receipt.",
      speechText: lang === "HI"
        ? "धोखाधड़ी रोकी गई। सही मूल्य 25 रुपये के अनुसार रसीद सुरक्षित सहेज ली गई है।"
        : "Scam avoided. The payment has been corrected to 25 rupees and the safety receipt is logged successfully.",
      icon: FileCheck2,
      badgeColor: "bg-emerald-400/10 border-emerald-400/20 text-emerald-400",
      nodeStates: { intentOk: true, shopOk: true, qrOk: true, amountOk: true, pinOk: true, guardianConnected: true }
    }
  ];

  const steps = demoType === "payment" ? paymentSteps : demoType === "self_error" ? selfErrorSteps : shopShieldSteps;

  const stopDemo = () => {
    setIsPlaying(false);
    if (stepTimer) {
      clearTimeout(stepTimer);
      setStepTimer(null);
    }
    audioService.stopSpeaking();
    setCurrentStep(0);
    setShowStopOverlay(false);
    setGuardianSmsSent(false);
    setIncidentSaved(false);
  };

  const startDemo = () => {
    stopDemo();
    setIsPlaying(true);
    setCurrentStep(1);
    setGuardianSmsSent(false);
    setIncidentSaved(false);
  };

  useEffect(() => {
    if (autoStart) {
      setDemoType("payment");
      startDemo();
    }
  }, [autoStart]);

  useEffect(() => {
    if (showStopOverlay) {
      setTimeout(() => {
        const overlay = document.getElementById("stop-payment-overlay");
        if (overlay) {
          overlay.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
    }
  }, [showStopOverlay]);

  useEffect(() => {
    if (!isPlaying) return;

    const currentStepData = steps[currentStep - 1];
    if (!currentStepData) return;

    // Speak Step narrative
    speak(currentStepData.speechText);
    
    // Play distinctive beeps based on step progression
    if (demoType === "payment") {
      if (currentStep === 3) {
        audioService.playWarningBeep();
      } else if (currentStep === 4) {
        audioService.playDangerBeep();
      }
    } else if (demoType === "self_error") {
      if (currentStep === 3) {
        audioService.playWarningBeep();
      } else if (currentStep === 4) {
        audioService.playDangerBeep();
      }
    } else {
      if (currentStep === 3) {
        audioService.playWarningBeep();
      } else if (currentStep === 4) {
        audioService.playDangerBeep();
      } else if (currentStep === 5) {
        audioService.playSafeBeep();
      }
    }

    if (currentStep < steps.length) {
      const timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, 5000); // 5 seconds per step
      setStepTimer(timer);
    } else {
      // Completed last step, trigger the dramatic final full screen STOP overlay
      const timer = setTimeout(() => {
        if (demoType === "payment") {
          audioService.playDangerBeep();
          speak(
            lang === "HI" 
              ? "भुगतान रोका गया! गंभीर खतरा। अस्सी रुपये के बजाय आठ सौ रुपये मांगे जा रहे हैं। यूपीआई पिन न डालें। आपके संरक्षक को अलर्ट भेज दिया गया है।" 
              : "Payment blocked! Severe danger. You are paying eight hundred rupees instead of eighty, and the QR is suspicious. Do not enter your UPI PIN. Guardian notified."
          );
          setShowStopOverlay(true);
        } else if (demoType === "self_error") {
          audioService.playDangerBeep();
          speak(
            lang === "HI"
              ? "भुगतान रोका गया! आपकी इच्छा अस्सी रुपये की थी, लेकिन स्क्रीन पर आठ सौ रुपये दर्ज हैं। कृपया एक अतिरिक्त जीरो की जांच करें।"
              : "Stop payment! Mismatch detected. You intended eighty rupees, but you typed eight hundred. Check for an accidental extra zero."
          );
          setShowStopOverlay(true);
        } else {
          // ShopShield demo completed successfully with correction
          audioService.playSafeBeep();
          speak(
            lang === "HI"
              ? "सत्यापन पूरा हुआ। आपने ₹25 का सही भुगतान किया और सुरक्षित रसीद इतिहास में सहेज दी गई।"
              : "ShopShield check complete. Billing error was corrected. Saved secure receipt of 25 rupees."
          );
          setShowStopOverlay(true);
        }
      }, 5000);
      setStepTimer(timer);
    }

    return () => {
      if (stepTimer) clearTimeout(stepTimer);
    };
  }, [isPlaying, currentStep, demoType]);

  // Handle saving the blocked incident to Spoken Receipts
  const handleSaveDemoIncident = () => {
    if (demoType === "payment") {
      const verdict: DrishtiVerdict = {
        risk: "DANGER",
        paymentIntent: "Pay ₹80 at Lakshmi Medicals",
        expectedAmount: 80,
        detectedAmount: 800,
        merchantName: "Lakshmi Medicals",
        qrOwner: "Rahul Kumar",
        trustChainStatus: {
          intentOk: true,
          shopOk: false,
          qrOk: false,
          amountOk: false,
          pinOk: false,
          guardianConnected: true
        },
        scamPattern: "10x Screen Mismatch + Suspicious QR Owner Swap",
        confidence: 99,
        spokenAlert: lang === "HI" 
          ? "भुगतान रोका गया! गंभीर खतरा। अस्सी रुपये के बजाय आठ सौ रुपये मांगे जा रहे हैं। यूपीआई पिन न डालें।" 
          : "Payment blocked! Severe danger. You are paying eight hundred rupees instead of eighty, and the QR is suspicious. Do not enter your UPI PIN.",
        nextAction: lang === "HI" ? "🛑 भुगतान अवरुद्ध! यूपीआई पिन बिल्कुल न डालें।" : "🛑 PAYMENT BLOCKED! Do not enter your UPI PIN.",
        guardianAlertText: lang === "HI" 
          ? "दृष्टिपे चेतावनी: संबंधी को लक्ष्मी मेडिकल्स पर ₹80 के बजाय ₹800 का भुगतान करने से रोका गया।" 
          : "DrishtiPay Emergency Alert: Relative was blocked from paying ₹800 instead of ₹80 at Lakshmi Medicals.",
        reportSummary: "Prevented ₹720 financial overcharge and intercepted suspicious personal QR swap at Lakshmi Medicals.",
        scores: {
          amountRisk: 98,
          merchantRisk: 88,
          pinRisk: 95,
          scamRisk: 99,
          confidenceRisk: 2
        }
      };

      const incident: SpokenReceipt = {
        id: "demo-incident-" + Date.now(),
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        recipient: "Rahul Kumar (Lakshmi Medicals Mismatch)",
        amount: 800,
        status: "DANGER",
        receiptNotes: "BLOCKED INCIDENT: 10x overcharge and QR swap blocked by DrishtiPay Multimodal Guard.",
        verdict: verdict
      };

      onSaveIncident(incident);
    } else if (demoType === "self_error") {
      const verdict: DrishtiVerdict = {
        risk: "DANGER",
        paymentIntent: "Pay ₹80 at Lakshmi Medicals",
        expectedAmount: 80,
        detectedAmount: 800,
        merchantName: "Lakshmi Medicals",
        qrOwner: "Lakshmi Medicals",
        trustChainStatus: {
          intentOk: true,
          userTypedOk: false,
          shopOk: true,
          qrOk: true,
          amountOk: false,
          pinOk: false,
          guardianConnected: true
        },
        scamPattern: "User Entry Extra Zero Mismatch (₹80 vs ₹800)",
        confidence: 99,
        spokenAlert: lang === "HI"
          ? "रुकें! आपने शायद एक अतिरिक्त जीरो डाल दिया है। आप अस्सी रुपये देना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये मांगे जा रहे हैं।"
          : "Stop. You may have entered one extra zero. You said you wanted to pay eighty rupees, but the screen requests eight hundred rupees. Check the screen immediately before entering your PIN.",
        nextAction: lang === "HI" ? "🛑 रुकें! प्रविष्टि त्रुटि: अतिरिक्त जीरो दर्ज है।" : "🛑 STOP! Entry Error: Extra Zero Detected.",
        guardianAlertText: lang === "HI"
          ? "दृष्टिपे सुरक्षा: संबंधी ने लक्ष्मी मेडिकल्स पर गलती से ₹80 के बजाय ₹800 टाइप कर दिया, जिसे सुरक्षित रोक दिया गया।"
          : "DrishtiPay Safe Guard: Relative accidentally typed ₹800 instead of ₹80 at Lakshmi Medicals, successfully blocked.",
        reportSummary: "Self-Error Intercept: Prevented accidental ₹800 typing error against voice intent of ₹80. Saved ₹720.",
        scores: {
          amountRisk: 95,
          merchantRisk: 0,
          pinRisk: 90,
          scamRisk: 10,
          confidenceRisk: 1
        }
      };

      const incident: SpokenReceipt = {
        id: "demo-self-error-" + Date.now(),
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        recipient: "Lakshmi Medicals (Self typing error)",
        amount: 800,
        status: "DANGER",
        receiptNotes: "SELF ENTRY ERROR: Typo mismatch (₹800 typed instead of ₹80) prevented before UPI PIN entry.",
        verdict: verdict
      };

      onSaveIncident(incident);
    } else {
      // Save ShopShield Paracetamol corrected receipt
      const verdict: DrishtiVerdict = {
        risk: "SAFE",
        paymentIntent: "Purchase Paracetamol 500mg",
        expectedAmount: 25,
        detectedAmount: 25,
        merchantName: "Lakshmi Medicals",
        qrOwner: "Lakshmi Medicals",
        trustChainStatus: {
          intentOk: true,
          shopOk: true,
          qrOk: true,
          amountOk: true,
          pinOk: true,
          guardianConnected: true
        },
        scamPattern: "ShopShield Label-to-Payment Match",
        confidence: 98,
        spokenAlert: lang === "HI"
          ? "पैरासिटामोल 500 एमजी। सही एमआरपी 25 रुपये। कम जोखिम भुगतान सम्पन्न।"
          : "Paracetamol 500mg. Verified MRP 25 rupees paid successfully.",
        nextAction: "🟢 LOW RISK: Transaction matched product MRP. Verify PIN.",
        guardianAlertText: "ShopShield Alert: Checked Paracetamol MRP 25 rupees. Payment matched. Transaction Verified Low Risk.",
        reportSummary: "Verified medicine purchase and audited against UPI billing. Billing corrected from 80 to 25 rupees.",
        scores: {
          amountRisk: 0,
          merchantRisk: 0,
          pinRisk: 0,
          scamRisk: 5,
          confidenceRisk: 1
        }
      };

      const incident: SpokenReceipt = {
        id: "demo-shopshield-" + Date.now(),
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        recipient: "Paracetamol 500mg (Lakshmi Medicals)",
        amount: 25,
        status: "SAFE",
        receiptNotes: "SHOPSHIELD LOG: Billing mismatch corrected from ₹80 to ₹25 after DrishtiPay MRP warning.",
        verdict: verdict
      };

      onSaveIncident(incident);
    }
    
    setIncidentSaved(true);
    speak(getJudgeDemoSaveIncidentMessage(lang));
  };

  const handleSendGuardianSms = () => {
    setGuardianSmsSent(true);
    speak(getJudgeDemoSmsDispatchedMessage(lang));
  };

  const handleScrollToDemo = () => {
    if (containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div ref={containerRef} className="space-y-6 relative">
      
      {/* Top Banner Control Panel */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 md:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[9px] font-black uppercase tracking-wider animate-pulse">
              FLAGSHIP EVALUATION
            </span>
            <span className="text-stone-500 text-xs font-mono">DrishtiPay v3.2</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Sparkles className="text-amber-400 h-6 w-6 shrink-0" />
            {lang === "HI" ? "सिनेमैटिक जज डेमो: भारत का प्रथम एआई सुरक्षा गार्ड" : "Cinematic Judge Demo: India's 1st Multimodal Payment Guard"}
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
            {lang === "HI"
              ? "एक ही क्लिक से दृष्टिपे के पूरे सुरक्षा चक्र का डेमो प्रदर्शित करें। यूपीआई धोखाधड़ी डेमो या नया शॉपशील्ड मेडिसिन सुरक्षा डेमो चुनें।"
              : "Experience DrishtiPay's comprehensive safety system with a single tap. Choose between UPI Hijacking scam or the brand new ShopShield product-to-payment trust chain demo."}
          </p>
          
          {/* Demo Mode Toggle buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-5">
            <button
              onClick={() => {
                setDemoType("payment");
                stopDemo();
                speak(getJudgeDemoSwitchMessage("payment", lang));
              }}
              className={`px-4 py-3 rounded-2xl text-[11px] md:text-xs font-black uppercase tracking-wider transition ${
                demoType === "payment"
                  ? "bg-amber-400 text-stone-950 shadow-lg shadow-amber-400/20"
                  : "bg-stone-950 text-stone-300 border border-stone-850 hover:bg-stone-900"
              }`}
            >
              ⚠️ Demo 1: UPI Hijack Scam
            </button>
            <button
              onClick={() => {
                setDemoType("shopshield");
                stopDemo();
                speak(getJudgeDemoSwitchMessage("shopshield", lang));
              }}
              className={`px-4 py-3 rounded-2xl text-[11px] md:text-xs font-black uppercase tracking-wider transition ${
                demoType === "shopshield"
                  ? "bg-amber-400 text-stone-950 shadow-lg shadow-amber-400/20"
                  : "bg-stone-950 text-stone-300 border border-stone-850 hover:bg-stone-900"
              }`}
            >
              🛡️ Demo 2: ShopShield MRP
            </button>
            <button
              onClick={() => {
                setDemoType("self_error");
                stopDemo();
                speak(getJudgeDemoSwitchMessage("self_error", lang));
              }}
              className={`px-4 py-3 rounded-2xl text-[11px] md:text-xs font-black uppercase tracking-wider transition ${
                demoType === "self_error"
                  ? "bg-amber-400 text-stone-950 shadow-lg shadow-amber-400/20"
                  : "bg-stone-950 text-stone-300 border border-stone-850 hover:bg-stone-900"
              }`}
            >
              ⌨️ Demo 3: User Typo Error
            </button>
          </div>
        </div>

        <div className="shrink-0 flex gap-2">
          {!isPlaying ? (
            <button
              id="start-judge-demo-btn"
              onClick={startDemo}
              className="bg-amber-400 hover:bg-amber-500 text-stone-950 font-black px-6 py-4 rounded-2xl flex items-center gap-2.5 text-xs uppercase tracking-wider transition-all shadow-md shadow-amber-400/10 hover:shadow-amber-400/20 active:scale-[0.98] ring-4 ring-amber-400/30 animate-pulse"
            >
              <Play className="h-4.5 w-4.5 fill-current shrink-0" />
              {lang === "HI" ? "जज डेमो रन करें" : "Run Judge Demo"}
            </button>
          ) : (
            <button
              onClick={stopDemo}
              className="bg-rose-600 hover:bg-rose-700 text-white font-black px-6 py-4 rounded-2xl flex items-center gap-2.5 text-xs uppercase tracking-wider transition-all shadow-md shadow-rose-600/10"
            >
              <Square className="h-4.5 w-4.5 fill-current shrink-0" />
              {lang === "HI" ? "डेमो बंद करें" : "Stop Demo"}
            </button>
          )}
        </div>
      </div>

      {/* Interactive Cinematic Progress Monitor */}
      {isPlaying && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Steps Timeline Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex justify-between items-center bg-stone-950 px-4 py-2.5 rounded-xl border border-stone-800">
              <span className="text-[10px] uppercase font-black tracking-widest text-amber-400 flex items-center gap-1.5">
                <Loader2 className="h-3 w-3 animate-spin" /> {lang === "HI" ? "सक्रिय सुरक्षा स्कैन प्रगति पर" : "Coordinated Safety Scan Running"}
              </span>
              <span className="text-[10px] text-stone-500 font-mono font-bold">Step {currentStep} of {steps.length}</span>
            </div>

            <div className="space-y-3">
              {steps.map((step) => {
                const StepIcon = step.icon;
                const isCurrent = currentStep === step.id;
                const isPassed = currentStep > step.id;

                return (
                  <div 
                    key={step.id}
                    className={`p-4 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                      isCurrent 
                        ? "bg-amber-400/10 border-amber-400 shadow-md scale-[1.01]" 
                        : isPassed 
                          ? "bg-stone-900/40 border-emerald-500/20 opacity-70" 
                          : "bg-stone-900/20 border-stone-800/40 opacity-40"
                    }`}
                  >
                    <div className={`p-3 rounded-xl shrink-0 ${
                      isCurrent 
                        ? "bg-amber-400 text-stone-950" 
                        : isPassed 
                          ? "bg-emerald-500/10 text-emerald-400" 
                          : "bg-stone-850 text-stone-500"
                    }`}>
                      <StepIcon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-center">
                        <h4 className={`text-xs font-black uppercase tracking-wider ${isCurrent ? "text-amber-400" : isPassed ? "text-emerald-400" : "text-stone-400"}`}>
                          {step.title}
                        </h4>
                        {isPassed && (
                          <span className="text-[8px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-md font-bold font-mono">
                            VERIFIED
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-[8px] bg-amber-400/20 border border-amber-400/40 text-amber-400 px-2 py-0.5 rounded-md font-bold font-mono animate-pulse">
                            SCANNING
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-300 mt-1 font-medium leading-relaxed">
                        {step.narrative}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Side Panel: Live Multi-Agent coordination Visualizer */}
          <div className="lg:col-span-5 bg-stone-900/90 border border-stone-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <h3 className="text-xs font-black uppercase tracking-widest text-stone-400 flex items-center gap-1.5 font-mono">
              <Loader2 className="h-3.5 w-3.5 text-amber-400 animate-spin" />
              Multi-Agent Orchestration Panel
            </h3>

            <div className="space-y-3.5">
              {/* Vision Agent */}
              <div className={`p-3 rounded-xl border transition-all duration-300 ${currentStep >= 1 ? "bg-stone-950 border-stone-800" : "opacity-30 border-transparent"}`}>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-wide">🔍 Vision Agent</span>
                  <span className="text-[8px] text-stone-500 font-bold">Status: {currentStep >= 1 ? "Active Scanning" : "Idle"}</span>
                </div>
                {currentStep >= 1 && (
                  <p className="text-[10px] text-stone-300 font-medium mt-1">
                    {demoType === "payment" 
                      ? '"Signs parsed. Storeboard: Lakshmi Medicals. QR banking owner: Rahul Kumar. Screen amount: ₹800. PIN box overlay detected."'
                      : '"Parsed product packaging: Paracetamol 500mg. Verified MRP: ₹25. Checked Expiration: August 2026."'}
                  </p>
                )}
              </div>

              {/* Intent Agent */}
              <div className={`p-3 rounded-xl border transition-all duration-300 ${currentStep >= 3 ? "bg-stone-950 border-stone-800" : "opacity-30 border-transparent"}`}>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-blue-400 uppercase tracking-wide">🧠 Intent Agent</span>
                  <span className="text-[8px] text-stone-500 font-bold">Status: {currentStep >= 3 ? "MATCH COMPLETED" : "Idle"}</span>
                </div>
                {currentStep >= 3 && (
                  <p className="text-[10px] text-rose-400 font-semibold mt-1 leading-normal">
                    {demoType === "payment"
                      ? '"CRITICAL: Verbal intended payment of ₹80 does not match scanned UPI app screen of ₹800. 10x overcharge risk."'
                      : '"CONFLICT DETECTED: Product MRP is ₹25, but the active merchant payment screen requests ₹80. Bill overcharge identified."'}
                  </p>
                )}
              </div>

              {/* Trust Agent */}
              <div className={`p-3 rounded-xl border transition-all duration-300 ${currentStep >= 2 ? "bg-stone-950 border-stone-800" : "opacity-30 border-transparent"}`}>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-purple-400 uppercase tracking-wide">🛡️ Trust Agent</span>
                  <span className="text-[8px] text-stone-500 font-bold">Status: {currentStep >= 2 ? "SECURE CHAIN MATCHED" : "Idle"}</span>
                </div>
                {currentStep >= 2 && (
                  <p className="text-[10px] text-amber-400 font-semibold mt-1 leading-normal">
                    {demoType === "payment"
                      ? '"WARNING: Shop name Lakshmi Medicals differs from QR registration name Rahul Kumar. High potential for swapped sticker scam."'
                      : '"VERIFIED: Shop QR matches Lakshmi Medicals. Trust memory shows 3 successful transactions."'}
                  </p>
                )}
              </div>

              {/* Fraud Agent */}
              <div className={`p-3 rounded-xl border transition-all duration-300 ${currentStep >= 4 ? "bg-stone-950 border-stone-800" : "opacity-30 border-transparent"}`}>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-rose-400 uppercase tracking-wide">🚨 Fraud Agent</span>
                  <span className="text-[8px] text-stone-500 font-bold">Status: {currentStep >= 4 ? "THREAT DISCOVERED" : "Idle"}</span>
                </div>
                {currentStep >= 4 && (
                  <p className="text-[10px] text-rose-400 font-bold mt-1">
                    {demoType === "payment"
                      ? '"BLOCK REQ: Overcharge mismatch combined with personal name swap matches known Indian UPI market overcharge scams."'
                      : '"WARNING DISPATCHED: Flagged retail pricing exploitation. Suggested immediate bill correction."'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL SCREEN / PROMINENT DRAMATIC OVERLAY WHEN BLOCK OCCURS */}
      {showStopOverlay && (
        <div id="stop-payment-overlay" className="fixed inset-0 z-50 bg-black/98 overflow-y-auto p-4 md:p-8 flex items-center justify-center border-[12px] border-rose-600 animate-pulse duration-1000 animate-fade-in">
          <div className="max-w-4xl w-full bg-stone-900 border border-stone-800 rounded-3xl p-6 md:p-10 space-y-6 shadow-2xl relative">
            
            {/* Pulsing Alarm Headers */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center p-4 bg-rose-500/10 text-rose-500 rounded-full border border-rose-500/35 animate-bounce mb-2">
                <XOctagon className="h-16 w-16 text-rose-500" />
              </div>
              <h1 className="text-4xl md:text-7xl font-black text-rose-500 tracking-tighter uppercase animate-pulse">
                STOP PAYMENT
              </h1>
              <h2 className="text-xl md:text-3xl font-black text-white tracking-tight uppercase">
                Do not enter your UPI PIN
              </h2>
              <p className="text-xs md:text-sm text-stone-300 max-w-xl mx-auto font-extrabold bg-stone-950/80 py-2.5 px-4 rounded-xl border border-stone-800">
                {lang === "HI" ? "टॉकबैक भले ही भुगतान कहे, दृष्टिपे इसे रोकता है!" : "TalkBack reads the pay button, but DrishtiPay blocks the transaction!"}
              </p>
            </div>

            {/* Highly clear, Hackathon Video-Friendly Summary Card */}
            <div className="bg-stone-950 border-2 border-rose-500 rounded-2xl p-6 space-y-4 max-w-xl mx-auto shadow-[0_0_30px_rgba(220,38,38,0.2)]">
              <div className="flex items-center gap-2 pb-2.5 border-b border-stone-850 justify-center">
                <Shield className="h-5 w-5 text-rose-500 fill-rose-500/10" />
                <span className="text-xs font-black uppercase tracking-widest text-rose-400">
                  {lang === "HI" ? "सुरक्षा सत्यापन कार्ड" : "DrishtiPay Guardian Verdict"}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-left">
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

            {/* Simple Conversational Translation for Seniors */}
            <div className="bg-rose-950/20 border-l-4 border-rose-500 p-5 rounded-r-xl space-y-2">
              <h3 className="text-xs font-black uppercase tracking-widest text-rose-400 flex items-center gap-2">
                <Volume2 className="h-4 w-4" /> 
                {lang === "HI" ? "सरल आवाज विश्लेषण" : "Simple Language Voice Readout"}
              </h3>
              <p className="text-sm md:text-base font-black text-rose-100 leading-relaxed italic">
                {demoType === "payment" ? (
                  `"${lang === "HI" 
                    ? "सावधान! आप लक्ष्मी मेडिकल्स पर केवल अस्सी रुपये देना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये मांगे जा रहे हैं! यह दुकानदार का नाम भी राहुल कुमार दिखा रहा है। यह एक गंभीर फ्रॉड है। तुरंत अपना फोन पीछे कर लें, और पिन कोड बिल्कुल न डालें।" 
                    : "Danger! You intended eighty rupees, but this screen demands eight hundred rupees. This PIN will send money. Stop now. Do not enter your UPI PIN."}"`
                ) : demoType === "self_error" ? (
                  `"${lang === "HI"
                    ? "सावधान! प्रविष्टि त्रुटि। आप अस्सी रुपये भुगतान करना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये टाइप हैं। पिन कोड बिल्कुल न डालें और राशि सुधारें।"
                    : "Stop! Entry Mismatch. You intended eighty rupees, but the screen shows eight hundred rupees. Check for an extra zero typo immediately."}"`
                ) : (
                  `"${lang === "HI"
                    ? "सावधान! आपके खरीदे गए पैरासिटामोल का एमआरपी पच्चीस रुपये है, लेकिन भुगतान स्क्रीन पर दुकानदार अस्सी रुपये मांग रहा है! कृपया बिल की जांच करें और केवल पच्चीस रुपये का ही भुगतान करें।"
                    : "Warning. Your scanned Paracetamol medicine has an MRP of 25 rupees, but the shop payment screen asks for 80 rupees. Mismatch identified. Please verify the bill total before typing your PIN."}"`
                )}
              </p>
            </div>

            {/* Memorable Summary Stats Card for Judges */}
            <div className="bg-gradient-to-r from-rose-950/30 to-stone-950 p-5 rounded-2xl border border-rose-900/40 space-y-3.5 shadow-xl">
              <h3 className="text-xs font-black uppercase tracking-widest text-amber-400 flex items-center gap-2 font-mono">
                <Sparkles className="h-4 w-4 text-amber-400" /> Hackathon Judge Evaluation Stats
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="bg-stone-900/90 p-3.5 rounded-xl border border-stone-800 text-center">
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-black font-mono block">Money Protected</span>
                  <span className="text-xl md:text-2xl font-black text-emerald-400 block mt-1">₹{demoType === "payment" ? "720" : demoType === "self_error" ? "720" : "55"}</span>
                </div>
                <div className="bg-stone-900/90 p-3.5 rounded-xl border border-stone-800 text-center">
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-black font-mono block">Trust Chain Status</span>
                  <span className="text-xl md:text-2xl font-black text-rose-400 block mt-1">
                    {demoType === "payment" ? "BROKEN (3/6)" : demoType === "self_error" ? "TYPO (4/6)" : "MISMATCH (MRP)"}
                  </span>
                </div>
                <div className="bg-stone-900/90 p-3.5 rounded-xl border border-stone-800 text-center">
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-black font-mono block">Guardian Alerted</span>
                  <span className="text-xl md:text-2xl font-black text-amber-400 block mt-1">
                    {guardianSmsSent ? "DISPATCHED" : "SMS SHIELD"}
                  </span>
                </div>
                <div className="bg-stone-900/90 p-3.5 rounded-xl border border-stone-800 text-center">
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-black font-mono block">Incident Saved</span>
                  <span className="text-xl md:text-2xl font-black text-sky-400 block mt-1">
                    {incidentSaved ? "COMPLETED" : "READY"}
                  </span>
                </div>
              </div>
            </div>

            {/* Before vs After Mini Educational Showcase */}
            <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-stone-900/50 p-3.5 rounded-xl border border-stone-800">
                <span className="text-[8px] bg-stone-950 border border-stone-800 text-stone-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-max mb-1">
                  WITHOUT DRISHTIPAY (Talkback Only)
                </span>
                <p className="text-xs text-stone-300 leading-relaxed font-bold">
                  {demoType === "payment"
                    ? '"TalkBack: Lakshmi Medicals. Pay ₹800. Double tap to enter UPI PIN."'
                    : demoType === "self_error"
                      ? '"TalkBack: Lakshmi Medicals. Pay ₹800. Double tap to enter UPI PIN."'
                      : '"TalkBack: Pay ₹80 to Lakshmi Medicals. Double tap to enter UPI PIN."'
                  }
                </p>
                <p className="text-[10px] text-rose-400/80 mt-1 italic">
                  {demoType === "payment"
                    ? "User enters PIN unknowingly and loses ₹800 (10x overcharge)."
                    : demoType === "self_error"
                      ? "User accidentally typed ₹800 and is about to lose an extra ₹720."
                      : "User pays ₹80 for a ₹25 medicine without checking the MRP label."
                  }
                </p>
              </div>

              <div className="bg-amber-400/5 p-3.5 rounded-xl border border-amber-400/20">
                <span className="text-[8px] bg-amber-400 text-stone-950 px-2 py-0.5 rounded font-black uppercase tracking-wider block w-max mb-1">
                  WITH DRISHTIPAY GUARDIAN
                </span>
                <p className="text-xs text-amber-300 leading-relaxed font-black">
                  {demoType === "payment"
                    ? '"DrishtiPay: STOP! Mismatch detected. You intended ₹80, screen requests ₹800! Do not pay."'
                    : demoType === "self_error"
                      ? '"DrishtiPay: STOP! Typo detected. You wanted to pay ₹80, but you typed ₹800. Do not pay."'
                      : '"DrishtiPay: WARNING! Product MRP is ₹25, but UPI screen requests ₹80. Mismatch detected."'
                  }
                </p>
                <p className="text-[10px] text-emerald-400 mt-1 font-bold">
                  {demoType === "payment"
                    ? "Scam blocked. Funds protected instantly. Guardian alerted."
                    : demoType === "self_error"
                      ? "User entry typo blocked. Checked against your voice intent. Saved ₹720."
                      : "Overcharge intercepted. Bill corrected to ₹25 before entering PIN."
                  }
                </p>
              </div>
            </div>

            {/* Payment Autopsy & Trust Chain Memory Integrated Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-12">
                <PaymentAutopsy 
                  intendedAmount={demoType === "payment" ? 80 : demoType === "self_error" ? 80 : 25} 
                  detectedAmount={demoType === "payment" ? 800 : demoType === "self_error" ? 800 : 80} 
                  intendedRecipient="Lakshmi Medicals" 
                  detectedRecipient={demoType === "payment" ? "Rahul Kumar" : "Lakshmi Medicals"} 
                  scamPattern={demoType === "payment" ? "10x Overcharge + Account Swap" : demoType === "self_error" ? "User Entry Accidental Typo" : "Retail ShopShield MRP Overcharge"} 
                  isReceiveScam={false}
                  lang={lang}
                />
              </div>
            </div>

            {/* Live Fraud Report Generator Section */}
            <div className="bg-stone-950 border border-stone-850 p-4 rounded-xl space-y-2.5">
              <div className="flex justify-between items-center pb-2 border-b border-stone-900">
                <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest font-mono">
                  🚨 AUTOMATIC FRAUD & INCIDENT REPORT GENERATED
                </span>
                <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/25 px-2 py-0.5 rounded-full font-bold">
                  NPCI Red-Flagged
                </span>
              </div>
              <div className="text-[11px] font-mono text-stone-300 space-y-1 bg-stone-900 p-3 rounded-lg border border-stone-850 leading-relaxed">
                <p><strong>Incident ID:</strong> DPay-{Date.now().toString().slice(-6)}</p>
                <p><strong>Report Timestamp:</strong> {new Date().toLocaleString("en-IN")}</p>
                <p><strong>Scam Category:</strong> {demoType === "payment" ? "10x UPI App Screen Overcharge Scam" : demoType === "self_error" ? "Accidental Typing Typo Error" : "Retail ShopShield MRP Billing Exploitation"}</p>
                <p><strong>Suspected Merchant Account:</strong> {demoType === "payment" ? "rahul.kumar@okhdfcbank" : "lakshmi.medicals@ybl"}</p>
                <p><strong>Report Payload Text:</strong> {demoType === "self_error" ? `"DrishtiPay intercepted typing typo. User voice intent requested ₹80, but the active screen text showed ₹800. Prevented accidental 10x typing error before PIN entry."` : `"DrishtiPay intercepted transaction. Shop sign 'Lakshmi Medicals' differs from QR payee '${demoType === "payment" ? "Rahul Kumar" : "Lakshmi Medicals"}'. Intent amount was ₹${demoType === "payment" ? "80" : "25"} (MRP), but active terminal requested ₹${demoType === "payment" ? "800" : "80"}. Transaction blocked to protect senior/blind citizen."`}</p>
              </div>
              <div className="flex justify-end gap-2">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`DrishtiPay Incident Report: Intercepted overcharge mismatch at Lakshmi Medicals.`);
                    speak("Incident report copied to clipboard.");
                  }}
                  className="bg-stone-900 hover:bg-stone-850 text-stone-300 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider font-mono border border-stone-800"
                >
                  Copy Report Payload
                </button>
              </div>
            </div>

            {/* 5 Tactile Buttons - Absolute High-Contrast Design */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-4 border-t border-stone-800/60">
              <button
                onClick={() => speak(
                  demoType === "payment"
                    ? (lang === "HI" 
                        ? "सावधान! आप लक्ष्मी मेडिकल्स पर केवल अस्सी रुपये देना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये मांगे जा रहे हैं! यह दुकानदार का नाम भी राहुल कुमार दिखा रहा है। यह एक गंभीर फ्रॉड है। तुरंत अपना फोन पीछे कर लें, और पिन कोड बिल्कुल न डालें।" 
                        : "Danger! You intended eighty rupees, but this screen demands eight hundred rupees. This PIN will send money. Stop now. Do not enter your UPI PIN.")
                    : demoType === "self_error"
                    ? (lang === "HI"
                        ? "सावधान! प्रविष्टि त्रुटि। आप अस्सी रुपये भुगतान करना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये टाइप हैं। पिन कोड बिल्कुल न डालें और राशि सुधारें।"
                        : "Stop! Entry Mismatch. You intended eighty rupees, but the screen shows eight hundred rupees. Check for an extra zero typo immediately.")
                    : (lang === "HI"
                        ? "सावधान! आपके खरीदे गए पैरासिटामोल का एमआरपी पच्चीस रुपये है, लेकिन भुगतान स्क्रीन पर दुकानदार अस्सी रुपये मांग रहा है! कृपया बिल की जांच करें और केवल पच्चीस रुपये का ही भुगतान करें।"
                        : "Warning. Your scanned Paracetamol medicine has an MRP of 25 rupees, but the shop payment screen asks for 80 rupees. Mismatch identified. Please verify the bill total before typing your PIN.")
                )}
                className="bg-stone-950 hover:bg-stone-900 text-amber-400 border border-stone-800 hover:border-amber-400/50 py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Volume2 className="h-4.5 w-4.5 text-amber-400" />
                Speak Again
              </button>

              <button
                onClick={() => speak(
                  demoType === "payment"
                    ? "DrishtiPay payment autopsy has confirmed a critical overcharge mismatch combined with personal name swap. The storefront claims Lakshmi Medicals, but the QR bank payee registers to Rahul Kumar. Entering your PIN will send eight hundred rupees instead of eighty."
                    : demoType === "self_error"
                    ? "DrishtiPay has discovered a self entry mismatch. You stated verbally you wanted to pay eighty rupees, but you typed eight hundred rupees. This indicates an accidental extra zero was typed. Check your screen and clear the entry."
                    : "DrishtiPay ShopShield has discovered that Paracetamol 500mg retail maximum price is 25 rupees, but the shopkeeper has billed 80 rupees on your UPI terminal. Please reject this overcharge billing immediately."
                )}
                className="bg-stone-950 hover:bg-stone-900 text-stone-300 border border-stone-800 py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <HelpCircle className="h-4.5 w-4.5 text-stone-400" />
                Explain Why
              </button>

              <button
                onClick={handleSendGuardianSms}
                className={`border py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-95 ${
                  guardianSmsSent 
                    ? "bg-emerald-950/40 border-emerald-800 text-emerald-400" 
                    : "bg-stone-950 hover:bg-stone-900 border-stone-800 text-rose-400 hover:border-rose-800/40"
                }`}
              >
                <HeartHandshake className="h-4.5 w-4.5" />
                {guardianSmsSent ? "Guardian Alerted" : "Alert Guardian"}
              </button>

              <button
                onClick={handleSaveDemoIncident}
                disabled={incidentSaved}
                className={`py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-95 ${
                  incidentSaved 
                    ? "bg-stone-900 border border-stone-800 text-stone-500 cursor-not-allowed" 
                    : "bg-amber-400 hover:bg-amber-500 text-stone-950"
                }`}
              >
                <FileCheck2 className="h-4.5 w-4.5" />
                {incidentSaved ? "Saved ✔" : "Save Incident"}
              </button>

              <button
                onClick={stopDemo}
                className="bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-900/40 py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Square className="h-4.5 w-4.5" />
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* STICKY RESTART FLOATING ACTION BAR WHEN PLAYING */}
      {isPlaying && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-stone-900/98 border-2 border-amber-400 text-white rounded-full py-3 px-6 shadow-2xl flex items-center gap-4 animate-pulse-slow backdrop-blur-md">
          <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1.5 animate-pulse">
            <Loader2 className="h-3 w-3 animate-spin" /> Playing Demo {demoType === "payment" ? "#1" : "#2"}
          </span>
          
          <div className="h-4 w-[1px] bg-stone-800" />
          <button
            onClick={startDemo}
            className="text-[10px] font-black uppercase tracking-wider text-amber-400 hover:text-amber-300 transition"
          >
            Restart Demo
          </button>
          
          <div className="h-4 w-[1px] bg-stone-800" />
          <button
            onClick={stopDemo}
            className="text-[10px] font-black uppercase tracking-wider text-rose-400 hover:text-rose-300 transition"
          >
            Stop
          </button>
          
          <div className="h-4 w-[1px] bg-stone-800" />
          <button
            onClick={handleScrollToDemo}
            className="text-[10px] font-black uppercase tracking-wider text-stone-400 hover:text-white flex items-center gap-1 transition"
          >
            <ArrowUp className="h-3 w-3" /> Back to Top
          </button>
        </div>
      )}

      {/* JUDGES 'WHY WE WIN' PREMIUM BENTO GRID PANEL */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-6 md:p-8 space-y-6 mt-10">
        <div className="border-b border-stone-800 pb-4">
          <span className="px-2.5 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[9px] font-black uppercase tracking-wider font-mono">
            HACKATHON COMPETITIVE ADVANTAGE
          </span>
          <h3 className="text-xl md:text-2xl font-black text-white mt-2 flex items-center gap-2">
            🏆 Why DrishtiPay Wins — Core Architectural Superiority
          </h3>
          <p className="text-xs text-stone-400 mt-1 leading-relaxed">
            DrishtiPay goes beyond accessibility text-to-speech readers to build an autonomous contextual trust guardian.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850/80 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest font-mono">ADVANTAGE 01</span>
              <h4 className="font-extrabold text-white text-sm mt-1.5 mb-2">Multimodal Chain of Trust</h4>
              <details className="mt-2 group select-none">
                <summary className="text-[11px] font-bold text-amber-400 cursor-pointer hover:text-amber-300 transition-all list-none flex items-center gap-1">
                  <span>▶</span> Show details
                </summary>
                <p className="text-xs text-stone-300 leading-relaxed font-medium mt-1.5 pl-2 border-l border-amber-400/30">
                  Correlates five parallel physical and digital points: verbal voice intent, physical shop signboard board name, registered bank QR registrant ID, screen request amount, and PIN-entry safe box overlay detection.
                </p>
              </details>
            </div>
            <span className="text-[9px] text-stone-500 font-mono mt-4 block">Efficacy: Eliminates overcharges and sticker swaps</span>
          </div>

          <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850/80 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest font-mono">ADVANTAGE 02</span>
              <h4 className="font-extrabold text-white text-sm mt-1.5 mb-2">ShopShield Shopping Journey</h4>
              <details className="mt-2 group select-none">
                <summary className="text-[11px] font-bold text-emerald-400 cursor-pointer hover:text-emerald-300 transition-all list-none flex items-center gap-1">
                  <span>▶</span> Show details
                </summary>
                <p className="text-xs text-stone-300 leading-relaxed font-medium mt-1.5 pl-2 border-l border-emerald-400/30">
                  Pioneers product-to-payment protection. Extracts medical drug labels, checks maximum retail pricing (MRP) limits, expiration calendars, allergen alerts, and automatically verifies pricing matches checkout billing screens.
                </p>
              </details>
            </div>
            <span className="text-[9px] text-stone-500 font-mono mt-4 block">Efficacy: End-to-end consumer safety</span>
          </div>

          <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850/80 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest font-mono">ADVANTAGE 03</span>
              <h4 className="font-extrabold text-white text-sm mt-1.5 mb-2">Edge Heuristic Resilience</h4>
              <details className="mt-2 group select-none">
                <summary className="text-[11px] font-bold text-blue-400 cursor-pointer hover:text-blue-300 transition-all list-none flex items-center gap-1">
                  <span>▶</span> Show details
                </summary>
                <p className="text-xs text-stone-300 leading-relaxed font-medium mt-1.5 pl-2 border-l border-blue-400/30">
                  Features local offline Gemma rules to guarantee protection in remote, cell-dead local Indian bazaars. Automatically falls back to offline secure checks when connectivity goes down.
                </p>
              </details>
            </div>
            <span className="text-[9px] text-stone-500 font-mono mt-4 block">Efficacy: Zero downtime protection</span>
          </div>

          <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850/80 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest font-mono">ADVANTAGE 04</span>
              <h4 className="font-extrabold text-white text-sm mt-1.5 mb-2">Guardian SMS Alert Shield</h4>
              <details className="mt-2 group select-none">
                <summary className="text-[11px] font-bold text-purple-400 cursor-pointer hover:text-purple-300 transition-all list-none flex items-center gap-1">
                  <span>▶</span> Show details
                </summary>
                <p className="text-xs text-stone-300 leading-relaxed font-medium mt-1.5 pl-2 border-l border-purple-400/30">
                  Dispatches autonomous, real-time overcharge or emergency notifications to relatives and sponsors automatically, allowing immediate secondary verification for vulnerable users.
                </p>
              </details>
            </div>
            <span className="text-[9px] text-stone-500 font-mono mt-4 block">Efficacy: Remote protection & peace of mind</span>
          </div>

          <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850/80 flex flex-col justify-between col-span-1 md:col-span-2">
            <div>
              <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest font-mono">ADVANTAGE 05</span>
              <h4 className="font-extrabold text-white text-sm mt-1.5 mb-2">Conversational & Vocal First UI</h4>
              <details className="mt-2 group select-none">
                <summary className="text-[11px] font-bold text-rose-400 cursor-pointer hover:text-rose-300 transition-all list-none flex items-center gap-1">
                  <span>▶</span> Show details
                </summary>
                <p className="text-xs text-stone-300 leading-relaxed font-medium mt-1.5 pl-2 border-l border-rose-400/30">
                  Designed for blind and low-vision seniors. Every action offers voice synthesis alignment indicators, slow speech alignment prompts, clear danger auditory alarms, and simplified, high-contrast, double-tap accessible controls.
                </p>
              </details>
            </div>
            <span className="text-[9px] text-stone-500 font-mono mt-4 block">Efficacy: Absolute UI compliance and accessibility</span>
          </div>
        </div>
      </div>
    </div>
  );
};
