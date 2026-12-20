import React from "react";
import { Volume2, Check, AlertTriangle, XOctagon, Info, FileText, ShieldCheck, Shield } from "lucide-react";
import { DrishtiVerdict, AppLanguage } from "../types";
import { TrustGraph } from "./TrustGraph";
import { RiskScorePanel } from "./RiskScorePanel";
import { PaymentAutopsy } from "./PaymentAutopsy";

interface VerdictPanelProps {
  highContrast: boolean;
  intendedAmount: string;
  intendedRecipient: string;
  lang: AppLanguage;
  saveReceipt: () => void;
  selectedScenario: string;
  setSelectedScenario: React.Dispatch<React.SetStateAction<string>>;
  setUploadedImage: React.Dispatch<React.SetStateAction<string | null>>;
  setVerdict: React.Dispatch<React.SetStateAction<DrishtiVerdict | null>>;
  speakMessage: (text: string) => void;
  verdict: DrishtiVerdict | null;
}

// Right column: verdict, trust chain and risk scores
export function VerdictPanel({ highContrast, intendedAmount, intendedRecipient, lang, saveReceipt, selectedScenario, setSelectedScenario, setUploadedImage, setVerdict, speakMessage, verdict }: VerdictPanelProps) {
  return (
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
  );
}
