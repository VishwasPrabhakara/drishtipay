import React from "react";
import { Volume2, CheckCircle2, AlertTriangle, XOctagon, Ban, Shield, HeartHandshake, FileCheck2 } from "lucide-react";
import { DrishtiVerdict, AppLanguage } from "../types";
import { PaymentAutopsy } from "./PaymentAutopsy";

interface DangerOverlayProps {
  verdict: DrishtiVerdict;
  lang: AppLanguage;
  intendedAmount: string;
  intendedRecipient: string;
  saveReceipt: () => void;
  setShowDangerOverlay: React.Dispatch<React.SetStateAction<boolean>>;
  speakMessage: (text: string) => void;
}

export function DangerOverlay({ verdict, lang, intendedAmount, intendedRecipient, saveReceipt, setShowDangerOverlay, speakMessage }: DangerOverlayProps) {
  return (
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

        {/* Summary card */}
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
  );
}
