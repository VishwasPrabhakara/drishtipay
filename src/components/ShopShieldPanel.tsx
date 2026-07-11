import React, { useState } from "react";
import { 
  ShieldAlert, AlertTriangle, CheckCircle2, Volume2, ShieldCheck, 
  ArrowRight, HeartHandshake, Sparkles, ShoppingBag, Receipt, AlertOctagon,
  Coins, Info, HelpCircle, FileCheck2, Camera
} from "lucide-react";
import { audioService } from "../utils/audio";
import { SpokenReceipt, DrishtiVerdict } from "../types";

interface ShopShieldPanelProps {
  onSaveReceipt: (receipt: SpokenReceipt) => void;
  lang: string;
}

interface ProductScenario {
  id: string;
  name: string;
  nameHI: string;
  mrp: number;
  expiry: string;
  expiryHI: string;
  type: "medicine" | "grocery" | "beverage" | "dairy";
  dosage?: string;
  dosageHI?: string;
  allergens?: string;
  allergensHI?: string;
  vegMark?: "veg" | "non-veg" | "none";
  warningType?: "none" | "expired" | "price_mismatch" | "allergen" | "prescription";
  riskLevel: "SAFE" | "WARNING" | "DANGER";
  spokenAlert: string;
  spokenAlertHI: string;
  details: string[];
  detailsHI: string[];
}

export const ShopShieldPanel: React.FC<ShopShieldPanelProps> = ({ onSaveReceipt, lang }) => {
  const [selectedProductId, setSelectedProductId] = useState<string>("paracetamol");
  const [scannedProduct, setScannedProduct] = useState<ProductScenario | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  
  // Mismatch comparison states
  const [upiScreenAmount, setUpiScreenAmount] = useState<string>("80");
  const [showComparison, setShowComparison] = useState(false);
  
  // Cash change states
  const [cashGiven, setCashGiven] = useState<string>("500");
  const [billTotal, setBillTotal] = useState<string>("230");
  const [expectedChange, setExpectedChange] = useState<number | null>(null);

  const productScenarios: ProductScenario[] = [
    {
      id: "paracetamol",
      name: "Paracetamol 500mg",
      nameHI: "पैरासिटामोल 500mg",
      mrp: 25,
      expiry: "August 2026",
      expiryHI: "अगस्त 2026",
      type: "medicine",
      dosage: "1 tablet every 8 hours or as prescribed",
      dosageHI: "हर 8 घंटे में 1 गोली या डॉक्टर के निर्देशानुसार",
      vegMark: "none",
      warningType: "prescription",
      riskLevel: "SAFE",
      spokenAlert: "Paracetamol 500mg. MRP 25 rupees. Expiry August 2026. Use only as prescribed.",
      spokenAlertHI: "पैरासिटामोल 500 एमजी। एमआरपी 25 रुपये। समाप्ति तिथि अगस्त 2026। केवल डॉक्टर की सलाह पर ही लें।",
      details: [
        "Product: Paracetamol 500mg",
        "MRP: ₹25 (Maximum Retail Price)",
        "Expiry Check: August 2026 (Safe)",
        "Dosage: Max 3 tablets daily. Take with food."
      ],
      detailsHI: [
        "उत्पाद: पैरासिटामोल 500mg",
        "एमआरपी: ₹25 (अधिकतम खुदरा मूल्य)",
        "समाप्ति जांच: अगस्त 2026 (सुरक्षित)",
        "खुराक: अधिकतम 3 गोलियां प्रतिदिन। भोजन के साथ लें।"
      ]
    },
    {
      id: "milk",
      name: "Organic Whole Milk 500ml",
      nameHI: "ऑर्गेनिक होल मिल्क 500ml",
      mrp: 32,
      expiry: "Expired Yesterday",
      expiryHI: "कल समाप्त हो गया है",
      type: "dairy",
      vegMark: "veg",
      warningType: "expired",
      riskLevel: "DANGER",
      spokenAlert: "Danger! This milk package expired yesterday. Do not buy or consume this product.",
      spokenAlertHI: "खतरा! यह दूध का पैकेट कल ही समाप्त हो गया है। इसे बिल्कुल न खरीदें।",
      details: [
        "Product: Organic Whole Milk 500ml",
        "MRP: ₹32",
        "Expiry Check: EXPIRED (Do not use)",
        "Allergens: Contains Milk/Dairy"
      ],
      detailsHI: [
        "उत्पाद: ऑर्गेनिक दूध 500ml",
        "एमआरपी: ₹32",
        "समाप्ति जांच: समाप्त हो चुका है (हानिकारक)",
        "एलर्जी चेतावनी: डेयरी शामिल है"
      ]
    },
    {
      id: "biscuit",
      name: "Premium Cashew Biscuits",
      nameHI: "प्रीमियम काजू बिस्कुट",
      mrp: 50,
      expiry: "December 2026",
      expiryHI: "दिसंबर 2026",
      type: "grocery",
      allergens: "Contains Gluten and Milk. Nut warning.",
      allergensHI: "इसमें ग्लूटेन और दूध शामिल है। काजू चेतावनी।",
      vegMark: "veg",
      warningType: "allergen",
      riskLevel: "WARNING",
      spokenAlert: "Warning. This product contains gluten and milk. Expiry December 2026. MRP is 50 rupees.",
      spokenAlertHI: "चेतावनी। इस बिस्कुट में ग्लूटेन और दूध शामिल है। समाप्ति तिथि दिसंबर 2026। एमआरपी 50 रुपये है।",
      details: [
        "Product: Premium Cashew Biscuits",
        "MRP: ₹50",
        "Expiry Check: December 2026 (Safe)",
        "Allergen warning: Wheat Gluten & Lactose detected"
      ],
      detailsHI: [
        "उत्पाद: प्रीमियम काजू बिस्कुट",
        "एमआरपी: ₹50",
        "समाप्ति जांच: दिसंबर 2026 (सुरक्षित)",
        "एलर्जी: गेहूं, ग्लूटेन और लैक्टोज का अंश पाया गया"
      ]
    },
    {
      id: "price-mismatch-demo",
      name: "Premium Butter Cookies",
      nameHI: "प्रीमियम बटर कुकीज",
      mrp: 50,
      expiry: "November 2026",
      expiryHI: "नवंबर 2026",
      type: "grocery",
      vegMark: "veg",
      warningType: "price_mismatch",
      riskLevel: "WARNING",
      spokenAlert: "The MRP is 50 rupees, but your payment asks 150 rupees. Mismatch detected.",
      spokenAlertHI: "एमआरपी 50 रुपये है, लेकिन भुगतान स्क्रीन पर 150 रुपये मांगे जा रहे हैं। गड़बड़ी पाई गई है।",
      details: [
        "Product: Premium Butter Cookies",
        "MRP: ₹50",
        "UPI Requested: ₹150 (3x Mismatch!)",
        "Safety verdict: Potential retail billing exploitation"
      ],
      detailsHI: [
        "उत्पाद: प्रीमियम बटर कुकीज",
        "एमआरपी: ₹50",
        "यूपीआई भुगतान मांग: ₹150 (3 गुना अधिक!)",
        "सुरक्षा निर्णय: खुदरा बिलिंग में धोखाधड़ी की संभावना"
      ]
    }
  ];

  const t = (en: string, hi: string) => {
    return lang === "HI" ? hi : en;
  };

  const handleRunProductScan = () => {
    setIsScanning(true);
    setScannedProduct(null);
    setShowComparison(false);
    
    const text = t("Scanning product label using ShopShield camera...", "शॉपशील्ड कैमरे द्वारा उत्पाद लेबल की स्कैनिंग चालू...");
    audioService.speak(text, 1.0, lang);

    setTimeout(() => {
      const selected = productScenarios.find(p => p.id === selectedProductId) || productScenarios[0];
      setScannedProduct(selected);
      setIsScanning(false);
      
      const speech = lang === "HI" ? selected.spokenAlertHI : selected.spokenAlert;
      audioService.speak(speech, 1.0, lang);
      
      if (selected.riskLevel === "DANGER") {
        audioService.playDangerBeep();
      } else if (selected.riskLevel === "WARNING") {
        audioService.playWarningBeep();
      } else {
        audioService.playSafeBeep();
      }
    }, 1500);
  };

  const speakAlert = () => {
    if (!scannedProduct) return;
    const text = lang === "HI" ? scannedProduct.spokenAlertHI : scannedProduct.spokenAlert;
    audioService.speak(text, 1.0, lang);
  };

  const handleComparePayment = () => {
    if (!scannedProduct) return;
    setShowComparison(true);
    
    const mrp = scannedProduct.mrp;
    const payAmt = parseFloat(upiScreenAmount) || 0;

    let text = "";
    if (payAmt > mrp) {
      audioService.playDangerBeep();
      text = lang === "HI"
        ? `सावधान! उत्पाद का एमआरपी ₹${mrp} है लेकिन भुगतान ₹${payAmt} मांग रहा है। भुगतान करने से पहले कुल बिल का मिलान करें।`
        : `Warning. Product MRP is ₹${mrp} but payment asks ₹${payAmt}. Verify bill total before paying.`;
    } else {
      audioService.playSafeBeep();
      text = lang === "HI"
        ? `सत्यापित। भुगतान राशि ₹${payAmt} उत्पाद मूल्य ₹${mrp} के दायरे में है।`
        : `Verified. Payment of ${payAmt} rupees aligns with product MRP of ${mrp} rupees.`;
    }
    audioService.speak(text, 1.0, lang);
  };

  const handleCalculateChange = () => {
    const cash = parseFloat(cashGiven) || 0;
    const bill = parseFloat(billTotal) || 0;
    const change = cash - bill;
    
    if (change < 0) {
      setExpectedChange(null);
      audioService.speak(
        lang === "HI" 
          ? "दी गई नकदी कुल बिल से कम है। कृपया जांचें।" 
          : "Cash given is less than the bill amount. Please check.",
        1.0, lang
      );
    } else {
      setExpectedChange(change);
      const text = lang === "HI"
        ? `कुल बिल ₹${bill} है। ₹${cash} देने पर, आपका अपेक्षित बचा हुआ पैसा ₹${change} होना चाहिए।`
        : `Expected change is ${change} rupees. Total bill is ${bill} rupees from ${cash} rupees cash.`;
      audioService.speak(text, 1.0, lang);
    }
  };

  const handleSaveShopReceipt = () => {
    if (!scannedProduct) return;
    
    const risk = scannedProduct.riskLevel;
    const finalAmt = showComparison ? parseFloat(upiScreenAmount) : scannedProduct.mrp;

    const verdict: DrishtiVerdict = {
      risk: risk,
      paymentIntent: `Purchase ${scannedProduct.name}`,
      expectedAmount: scannedProduct.mrp,
      detectedAmount: finalAmt,
      merchantName: t("Retail Pharmacy/Store", "रिटेल स्टोर"),
      qrOwner: t("Retail Checkout Account", "चेकआउट खाता"),
      trustChainStatus: {
        intentOk: true,
        shopOk: true,
        qrOk: true,
        amountOk: !showComparison || finalAmt === scannedProduct.mrp,
        pinOk: true,
        guardianConnected: true
      },
      scamPattern: scannedProduct.warningType === "expired" ? "Expired Product Purchase Warning" : "ShopShield Label Verification",
      spokenAlert: lang === "HI" ? scannedProduct.spokenAlertHI : scannedProduct.spokenAlert,
      nextAction: risk === "DANGER" ? t("🚨 DO NOT PURCHASE - EXPIRED", "🚨 उत्पाद न खरीदें - पुराना/समाप्त") : t("Verified ShopShield Scan", "सत्यापित उत्पाद सुरक्षा"),
      confidence: 98,
      guardianAlertText: `ShopShield: Checked ${scannedProduct.name}. Status: ${risk}`,
      reportSummary: `Verified purchase of ${scannedProduct.name} with MRP ${scannedProduct.mrp}`,
      scores: {
        amountRisk: 0,
        merchantRisk: 0,
        pinRisk: 0,
        scamRisk: risk === "DANGER" ? 95 : 10,
        confidenceRisk: 2
      }
    };

    const newReceipt: SpokenReceipt = {
      id: "shop-rcpt-" + Date.now(),
      timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      recipient: scannedProduct.name + " (" + t("Product Scan", "उत्पाद स्कैन") + ")",
      amount: finalAmt,
      status: risk,
      receiptNotes: t(
        `ShopShield Safety Verification Log: MRP ₹${scannedProduct.mrp}. Expiry: ${scannedProduct.expiry}.`,
        `शॉपशील्ड सुरक्षा सत्यापन रसीद: एमआरपी ₹${scannedProduct.mrp}। समाप्ति तिथि: ${scannedProduct.expiryHI}।`
      ),
      verdict
    };

    onSaveReceipt(newReceipt);
    audioService.speak(
      lang === "HI" ? "उत्पाद सुरक्षा रसीद सहेज ली गई है।" : "Product safety verification saved to receipts.",
      1.0, lang
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Introduction Card */}
      <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 md:p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 bg-amber-400 text-stone-950 rounded-full text-[9px] font-black uppercase tracking-wider">
              SHOPSHIELD JOURNEY
            </span>
            <span className="text-stone-500 text-xs font-mono">DrishtiPay v3.2</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <ShoppingBag className="text-amber-400 h-6 w-6 shrink-0" />
            {t("ShopShield: Protecting the Full Shopping Journey", "शॉपशील्ड: संपूर्ण खरीद सुरक्षा")}
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
            {t(
              "Protecting you before the payment happens: DrishtiPay verifies what you buy, what it costs, any health or allergen alerts, and ensures you aren't overcharged.",
              "भुगतान से पहले सुरक्षा: दृष्टिपे जांचता है कि आप क्या खरीद रहे हैं, उसका वास्तविक मूल्य क्या है, क्या उत्पाद समाप्त हो चुका है, और क्या आपसे अधिक पैसे तो नहीं वसूले जा रहे हैं।"
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Label Scanner Controls */}
        <div className="lg:col-span-6 space-y-5">
          
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-stone-800">
              <Camera className="text-amber-400 h-5 w-5 shrink-0" />
              <h3 className="text-xs font-black uppercase tracking-widest text-stone-300">
                {t("1. Scan Product Label / Select Mockup", "1. उत्पाद लेबल स्कैन करें / उदाहरण चुनें")}
              </h3>
            </div>

            {/* Simulated preset product selector */}
            <div className="space-y-2">
              <label className="text-[10px] text-stone-400 uppercase font-black tracking-wide block">
                {t("Choose Product to Scan", "स्कैन करने के लिए उत्पाद चुनें")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "paracetamol", label: "💊 Paracetamol 500mg" },
                  { id: "milk", label: "🥛 Expired Milk 500ml" },
                  { id: "biscuit", label: "🍪 Cashew Biscuits" },
                  { id: "price-mismatch-demo", label: "🍪 Butter Cookies (Price Check)" }
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProductId(p.id);
                      audioService.speak(`Selected ${p.label}`, 1.0, lang);
                    }}
                    className={`p-2.5 rounded-xl text-left border text-[10px] font-black uppercase tracking-tight transition ${
                      selectedProductId === p.id 
                        ? "bg-amber-400 text-stone-950 border-amber-400" 
                        : "bg-stone-950 hover:bg-stone-900 text-stone-400 border-stone-850"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Big Tactical Action Scan Button */}
            <button
              onClick={handleRunProductScan}
              disabled={isScanning}
              className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2.5 ${
                isScanning
                  ? "bg-stone-800 text-stone-500 border border-stone-750 cursor-not-allowed animate-pulse"
                  : "bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 hover:brightness-105 active:scale-[0.98] focus:ring-4 focus:ring-amber-500"
              }`}
            >
              <ShoppingBag className="h-4.5 w-4.5 text-stone-950" />
              {isScanning ? t("SHOPSHIELD SCANNING LABEL...", "शॉपशील्ड लेबल स्कैन कर रहा है...") : t("SCAN PRODUCT LABEL (SHOPSHIELD)", "उत्पाद लेबल स्कैन करें (शॉपशील्ड)")}
            </button>
          </div>

          {/* Cash Change Calculator Section */}
          <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-stone-800">
              <Coins className="text-amber-400 h-5 w-5 shrink-0" />
              <h3 className="text-xs font-black uppercase tracking-widest text-stone-300">
                {t("💵 Cash Change Calculator for Seniors", "💵 नकदी भुगतान गणना (बुजुर्गों हेतु)")}
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-stone-400 uppercase font-black block mb-1">
                  {t("Cash Given (₹)", "दिया गया नोट/पैसा (₹)")}
                </label>
                <input 
                  type="number"
                  value={cashGiven}
                  onChange={(e) => setCashGiven(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-800 text-white rounded-xl text-xs font-black"
                  placeholder="e.g. 500"
                />
              </div>
              <div>
                <label className="text-[10px] text-stone-400 uppercase font-black block mb-1">
                  {t("Bill Total (₹)", "कुल बिल मूल्य (₹)")}
                </label>
                <input 
                  type="number"
                  value={billTotal}
                  onChange={(e) => setBillTotal(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-800 text-white rounded-xl text-xs font-black"
                  placeholder="e.g. 230"
                />
              </div>
            </div>

            <button
              onClick={handleCalculateChange}
              className="w-full py-2.5 bg-stone-950 hover:bg-stone-850 border border-stone-850 hover:border-stone-750 text-stone-300 rounded-xl text-[10px] font-black uppercase tracking-wider transition"
            >
              {t("Calculate Expected Change", "बचे हुए पैसे की गणना करें")}
            </button>

            {expectedChange !== null && (
              <div className="bg-emerald-950/20 border border-emerald-500/20 p-3 rounded-xl flex justify-between items-center">
                <span className="text-xs text-stone-300 font-bold">{t("Expected Change back:", "वापस मिलने वाले पैसे:")}</span>
                <span className="text-sm font-black text-emerald-400">₹{expectedChange}</span>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Scan Result Card & Trust Chain Diagram */}
        <div className="lg:col-span-6 space-y-5">
          
          {!scannedProduct ? (
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-10 text-center space-y-3">
              <ShoppingBag className="h-10 w-10 text-stone-600 mx-auto" />
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-400">
                {t("Awaiting Product Scan", "उत्पाद स्कैन की प्रतीक्षा")}
              </h4>
              <p className="text-[11px] text-stone-500 max-w-xs mx-auto leading-normal">
                {t(
                  "Select a product option and scan to inspect specifications, safety, allergy triggers, and compare with UPI billing.",
                  "कृपया उत्पाद चुनें और एमआरपी, समाप्ति और मूल्य मिलान की लाइव जांच करने के लिए स्कैन बटन दबाएं।"
                )}
              </p>
            </div>
          ) : (
            <div className="bg-stone-900 border border-stone-800 rounded-3xl p-5 md:p-6 space-y-5 animate-fade-in">
              
              {/* Product Info & Verdict Badge */}
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${
                    scannedProduct.riskLevel === "SAFE"
                      ? "bg-emerald-950 border-emerald-800 text-emerald-400"
                      : scannedProduct.riskLevel === "WARNING"
                        ? "bg-amber-950 border-amber-800 text-amber-400"
                        : "bg-rose-950 border-rose-800 text-rose-400"
                  }`}>
                    {scannedProduct.riskLevel} {t("SAFETY VERDICT", "सुरक्षा निर्णय")}
                  </span>
                  <h3 className="text-lg font-black text-white mt-1.5">{lang === "HI" ? scannedProduct.nameHI : scannedProduct.name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-stone-400 uppercase font-black block">{t("Retail MRP", "रिटेल एमआरपी")}</span>
                  <span className="text-lg font-black text-amber-400">₹{scannedProduct.mrp}</span>
                </div>
              </div>

              {/* Product Specifications */}
              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 space-y-2 text-xs">
                {scannedProduct.dosage && (
                  <div className="flex justify-between border-b border-stone-900 pb-1.5">
                    <span className="text-stone-500 font-bold">{t("Medication Dosage", "खुराक निर्देश")}:</span>
                    <span className="text-stone-200 font-black">{lang === "HI" ? scannedProduct.dosageHI : scannedProduct.dosage}</span>
                  </div>
                )}
                {scannedProduct.allergens && (
                  <div className="flex justify-between border-b border-stone-900 pb-1.5">
                    <span className="text-stone-500 font-bold">{t("Allergens / Risks", "एलर्जी चेतावनी")}:</span>
                    <span className="text-rose-400 font-black">{lang === "HI" ? scannedProduct.allergensHI : scannedProduct.allergens}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-stone-900 pb-1.5">
                  <span className="text-stone-500 font-bold">{t("Expiration Date", "समाप्ति तिथि")}:</span>
                  <span className={`font-black ${scannedProduct.warningType === "expired" ? "text-rose-400" : "text-stone-200"}`}>
                    {lang === "HI" ? scannedProduct.expiryHI : scannedProduct.expiry}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500 font-bold">{t("Diet Mark", "शाकाहारी चिन्ह")}:</span>
                  <span className="text-stone-200 font-bold">
                    {scannedProduct.vegMark === "veg" ? "🟢 VEG" : scannedProduct.vegMark === "non-veg" ? "🔴 NON-VEG" : "⚪ N/A"}
                  </span>
                </div>
              </div>

              {/* Broadcast Speech Block */}
              <div className="bg-stone-950 border border-stone-850 p-4 rounded-xl space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-amber-400 flex items-center gap-1 uppercase tracking-widest font-mono">
                    <Volume2 className="h-4 w-4" /> {t("SHOPSHIELD VOICE ALERT", "शॉपशील्ड वॉयस संदेश")}
                  </span>
                  <button
                    onClick={speakAlert}
                    className="bg-amber-400 hover:bg-amber-500 text-stone-950 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider"
                  >
                    {t("Listen / सुनें", "पुनः सुनें")}
                  </button>
                </div>
                <p className="text-xs text-stone-200 leading-relaxed italic font-medium">
                  "{lang === "HI" ? scannedProduct.spokenAlertHI : scannedProduct.spokenAlert}"
                </p>
              </div>

              {/* Step 3: Compare product MRP with UPI screen */}
              <div className="border border-stone-800 p-4 rounded-2xl space-y-3 bg-stone-950">
                <h4 className="text-[10px] text-amber-400 uppercase font-black tracking-wider flex items-center gap-1.5">
                  <Receipt className="h-4 w-4" />
                  {t("Compare with active UPI payment", "सक्रिय यूपीआई भुगतान से तुलना")}
                </h4>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input 
                      type="number"
                      value={upiScreenAmount}
                      onChange={(e) => setUpiScreenAmount(e.target.value)}
                      className="w-full px-3 py-2.5 bg-stone-900 border border-stone-800 text-white rounded-xl text-xs font-black focus:ring-1 focus:ring-amber-500"
                      placeholder="e.g. 80"
                    />
                  </div>
                  <button
                    onClick={handleComparePayment}
                    className="bg-amber-400 hover:bg-amber-500 text-stone-950 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition"
                  >
                    {t("COMPARE", "मूल्य तुलना")}
                  </button>
                </div>

                {showComparison && (
                  <div className={`p-3 rounded-xl border text-xs font-medium leading-relaxed ${
                    parseFloat(upiScreenAmount) > scannedProduct.mrp
                      ? "bg-rose-950/20 border-rose-500 text-rose-300"
                      : "bg-emerald-950/20 border-emerald-500/20 text-emerald-300"
                  }`}>
                    {parseFloat(upiScreenAmount) > scannedProduct.mrp ? (
                      <p>
                        ⚠️ <strong>{t("OVERCHARGE WARNING:", "अधिक वसूली चेतावनी:")}</strong> {lang === "HI" ? (
                          `सावधान! उत्पाद एमआरपी ₹${scannedProduct.mrp} है लेकिन भुगतान ₹${upiScreenAmount} मांग रहा है। भुगतान करने से पहले कुल बिल का मिलान करें।`
                        ) : (
                          `Warning. Product MRP is ₹${scannedProduct.mrp} but payment asks ₹${upiScreenAmount}. Verify bill total before paying.`
                        )}
                      </p>
                    ) : (
                      <p>
                        🟢 {t("Safe pricing matched. Payment requests", "मूल्य मिलान हुआ। पेमेंट स्क्रीन राशि")} ₹{upiScreenAmount} {t("is within product boundary of", "उत्पाद मूल्य सीमा")} ₹{scannedProduct.mrp}.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Product-to-Payment Trust Chain Diagram */}
              <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 space-y-2">
                <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest font-mono">
                  ⛓️ SHOPPING-TO-PAYMENT TRUST CHAIN FLOW
                </span>
                <div className="flex flex-wrap items-center justify-between text-[9px] text-stone-400 pt-2 font-black gap-2">
                  <div className="text-center shrink-0">
                    <div className="h-6 w-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-1 text-xs">✓</div>
                    <span>Product Label</span>
                  </div>
                  <ArrowRight className="h-3 w-3 text-stone-700" />
                  <div className="text-center shrink-0">
                    <div className="h-6 w-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-1 text-xs">✓</div>
                    <span>MRP</span>
                  </div>
                  <ArrowRight className="h-3 w-3 text-stone-700" />
                  <div className="text-center shrink-0">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center mx-auto mb-1 text-xs ${
                      showComparison && parseFloat(upiScreenAmount) > scannedProduct.mrp
                        ? "bg-rose-500/20 text-rose-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}>
                      {showComparison && parseFloat(upiScreenAmount) > scannedProduct.mrp ? "✗" : "✓"}
                    </div>
                    <span className={showComparison && parseFloat(upiScreenAmount) > scannedProduct.mrp ? "text-rose-400" : ""}>Bill Amount</span>
                  </div>
                  <ArrowRight className="h-3 w-3 text-stone-700" />
                  <div className="text-center shrink-0">
                    <div className="h-6 w-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-1 text-xs">✓</div>
                    <span>QR Owner</span>
                  </div>
                  <ArrowRight className="h-3 w-3 text-stone-700" />
                  <div className="text-center shrink-0">
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center mx-auto mb-1 text-xs ${
                      showComparison && parseFloat(upiScreenAmount) > scannedProduct.mrp
                        ? "bg-rose-500/20 text-rose-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}>
                      {showComparison && parseFloat(upiScreenAmount) > scannedProduct.mrp ? "✗" : "✓"}
                    </div>
                    <span className={showComparison && parseFloat(upiScreenAmount) > scannedProduct.mrp ? "text-rose-400" : ""}>UPI Screen</span>
                  </div>
                  <ArrowRight className="h-3 w-3 text-stone-700" />
                  <div className="text-center shrink-0">
                    <div className="h-6 w-6 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-1 text-xs">✓</div>
                    <span>Receipt</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2 border-t border-stone-800/60">
                <button
                  onClick={handleSaveShopReceipt}
                  className="flex-1 bg-stone-850 hover:bg-stone-800 text-amber-400 border border-stone-800 py-3 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                >
                  <FileCheck2 className="h-4.5 w-4.5" />
                  {t("Save Shop Receipt", "उत्पाद सुरक्षा रसीद सहेजें")}
                </button>
                <button
                  onClick={() => {
                    setScannedProduct(null);
                    setShowComparison(false);
                    setExpectedChange(null);
                  }}
                  className="px-4 bg-stone-950 hover:bg-stone-900 border border-stone-850 text-stone-400 rounded-xl text-xs font-black uppercase tracking-wider"
                >
                  {t("Dismiss", "खारिज करें")}
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
