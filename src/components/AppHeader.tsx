import React from "react";
import { ShieldAlert } from "lucide-react";
import { AppLanguage } from "../types";
import { getLanguageWelcomeMessage, getThemeChangeMessage, getVoiceMismatchSpokenAlert } from "../utils/i18n";
import { audioService } from "../utils/audio";

interface AppHeaderProps {
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
  lang: AppLanguage;
  setLang: React.Dispatch<React.SetStateAction<AppLanguage>>;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  setAutoPlayDemo: React.Dispatch<React.SetStateAction<boolean>>;
  speakMessage: (text: string) => void;
  t: (key: string, defaultEn: string) => string;
}

// Top bar: language, contrast toggle and quick demo
export function AppHeader({ highContrast, setHighContrast, lang, setLang, setActiveTab, setAutoPlayDemo, speakMessage, t }: AppHeaderProps) {
  return (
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

          {/* Start the 60-second guided demo */}
          <button
            onClick={() => {
              setActiveTab("demo");
              setAutoPlayDemo(true);
              audioService.speak("Starting the sixty second guided demo.", 1.0, lang);
              setTimeout(() => {
                const btn = document.getElementById("start-guided-demo-btn");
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
            ▶ Run Guided Demo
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
  );
}
