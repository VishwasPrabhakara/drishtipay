import React from "react";
import { AlertOctagon, ShieldCheck, Activity } from "lucide-react";
import { RiskScores, RiskLevel } from "../types";

interface RiskScorePanelProps {
  scores: RiskScores;
  riskLevel: RiskLevel;
  lang: string;
}

export const RiskScorePanel: React.FC<RiskScorePanelProps> = ({ scores, riskLevel, lang }) => {
  // Calculate average safety score
  const avgRisk = Math.round(
    (scores.amountRisk + scores.merchantRisk + scores.pinRisk + scores.scamRisk) / 4
  );

  const getMeterColor = (score: number) => {
    if (score >= 75) return "bg-rose-500";
    if (score >= 40) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const getTextColor = (score: number) => {
    if (score >= 75) return "text-rose-400";
    if (score >= 40) return "text-amber-400";
    return "text-emerald-400";
  };

  const scoreLabels = [
    { key: "amountRisk", label: lang === "HI" ? "राशि में अंतर जोखिम" : lang === "KN" ? "ಮೊತ್ತ ವ್ಯತ್ಯಾಸದ ಅಪಾಯ" : "Amount Mismatch Risk", value: scores.amountRisk },
    { key: "merchantRisk", label: lang === "HI" ? "दुकानदार पहचान जोखिम" : lang === "KN" ? "ವ್ಯಾಪಾರಿ ಗುರುತಿನ ಅಪಾಯ" : "Merchant Identity Risk", value: scores.merchantRisk },
    { key: "pinRisk", label: lang === "HI" ? "यूपीआई पिन चोरी जोखिम" : lang === "KN" ? "ಯುಪಿಐ ಪಿನ್ ಕಳ್ಳತನದ ಅಪಾಯ" : "UPI PIN Seizure Risk", value: scores.pinRisk },
    { key: "scamRisk", label: lang === "HI" ? "फ्रॉड पैटर्न मैच" : lang === "KN" ? "ವಂಚನೆ ಮಾದರಿ ಹೊಂದಾಣಿಕೆ" : "Known Scam Pattern Risk", value: scores.scamRisk },
    { key: "confidenceRisk", label: lang === "HI" ? "एआई विश्वास अनिश्चितता" : lang === "KN" ? "ಎಐ ಅನಿಶ್ಚಿತತೆಯ ಅಪಾಯ" : "AI Scan Uncertainty", value: scores.confidenceRisk },
  ];

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 md:p-5 shadow-lg space-y-4">
      <div className="flex justify-between items-center border-b border-stone-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-amber-400" />
          <h4 className="text-xs font-black uppercase tracking-widest text-stone-200">
            {lang === "HI" ? "एआई सुरक्षा रिस्क स्कोरकार्ड" : lang === "KN" ? "ಎಐ ಸುರಕ್ಷತಾ ಅಪಾಯದ ಸ್ಕೋರ್‌ಕಾರ್ಡ್" : "DrishtiPay AI Safety Risk Scorecard"}
          </h4>
        </div>
        <div className="flex items-center gap-1.5 bg-stone-950/80 px-2.5 py-1 rounded-lg border border-stone-800">
          <span className="text-[10px] uppercase font-bold text-stone-400">Threat Level:</span>
          <span className={`text-[10px] font-black uppercase tracking-wide ${
            riskLevel === "DANGER" ? "text-rose-500 animate-pulse" : riskLevel === "WARNING" ? "text-amber-500" : "text-emerald-500"
          }`}>
            {riskLevel}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Core Visual Dial */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-stone-950 rounded-xl border border-stone-800/80 text-center">
          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">
            {lang === "HI" ? "एकीकृत सुरक्षा खतरा" : lang === "KN" ? "ಒಟ್ಟಾರೆ ಅಪಾಯದ ಪ್ರಮಾಣ" : "Consolidated Threat Level"}
          </p>
          <div className="relative flex items-center justify-center h-24 w-24 my-2.5">
            {/* Simple visual concentric indicator */}
            <div className={`absolute inset-0 rounded-full border-4 border-dashed animate-spin ${
              riskLevel === "DANGER" ? "border-rose-500/20" : riskLevel === "WARNING" ? "border-amber-500/20" : "border-emerald-500/20"
            }`} style={{ animationDuration: "12s" }} />
            
            <div className={`flex flex-col items-center justify-center h-20 w-20 rounded-full border-2 ${
              riskLevel === "DANGER" 
                ? "bg-rose-950/30 border-rose-500 text-rose-400" 
                : riskLevel === "WARNING" 
                  ? "bg-amber-950/30 border-amber-500 text-amber-400" 
                  : "bg-emerald-950/30 border-emerald-500 text-emerald-400"
            }`}>
              <span className="text-2xl font-black">{avgRisk}%</span>
              <span className="text-[8px] uppercase tracking-wider font-extrabold font-mono">RISK</span>
            </div>
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
            {riskLevel === "DANGER" ? (
              <>
                <AlertOctagon className="h-3 w-3 text-rose-400" />
                {lang === "HI" ? "गंभीर खतरा ब्लॉक" : "Severe Threat Blocked"}
              </>
            ) : riskLevel === "WARNING" ? (
              <>
                <AlertOctagon className="h-3 w-3 text-amber-400" />
                {lang === "HI" ? "सावधानी अपेक्षित" : "Cautionary Warning"}
              </>
            ) : (
              <>
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                {lang === "HI" ? "सुरक्षित सत्यापित" : "Verified Secure"}
              </>
            )}
          </span>
        </div>

        {/* Detailed Horizontal Bars */}
        <div className="md:col-span-7 space-y-3.5">
          {scoreLabels.map((item) => (
            <div key={item.key} className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-black tracking-wide">
                <span className="text-stone-300 uppercase">{item.label}</span>
                <span className={`${getTextColor(item.value)}`}>{item.value}%</span>
              </div>
              <div className="w-full bg-stone-950 rounded-full h-2 border border-stone-800">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${getMeterColor(item.value)}`} 
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
