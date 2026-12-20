import React from "react";
import { AppLanguage } from "../types";
import { StructuredIntent } from "../utils/intentParser";
import { Mic, MicOff } from "lucide-react";

interface VoiceIntentCardProps {
  handleConfirmVoiceIntent: () => void;
  handleEditIntentManually: () => void;
  highContrast: boolean;
  intendedAmount: string;
  intendedRecipient: string;
  isOfflineMode: boolean;
  isRecordingIntent: boolean;
  lang: AppLanguage;
  manualIntentEdit: boolean;
  processCapturedTranscript: (transcript: string) => void;
  setIntendedAmount: React.Dispatch<React.SetStateAction<string>>;
  setIntendedRecipient: React.Dispatch<React.SetStateAction<string>>;
  setIsOfflineMode: React.Dispatch<React.SetStateAction<boolean>>;
  setManualIntentEdit: React.Dispatch<React.SetStateAction<boolean>>;
  showVoiceConfirm: boolean;
  speakMessage: (text: string) => void;
  startRecordingIntent: () => void;
  voiceIntent: StructuredIntent | null;
}

// Step 1: capture what the user means to pay, by voice or by hand
export function VoiceIntentCard({ handleConfirmVoiceIntent, handleEditIntentManually, highContrast, intendedAmount, intendedRecipient, isOfflineMode, isRecordingIntent, lang, manualIntentEdit, processCapturedTranscript, setIntendedAmount, setIntendedRecipient, setIsOfflineMode, setManualIntentEdit, showVoiceConfirm, speakMessage, startRecordingIntent, voiceIntent }: VoiceIntentCardProps) {
  return (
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

      {/* Simulated Clickable Speech Prompts (fallback when the microphone is unavailable) */}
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
  );
}
