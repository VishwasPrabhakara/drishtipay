import React from "react";
import { ShieldCheck } from "lucide-react";

interface WhyDifferentProps {
  lang: string;
}

export const WhyDifferent: React.FC<WhyDifferentProps> = ({ lang }) => {
  const t = (en: string, hi: string) => {
    return lang === "HI" ? hi : en;
  };

  return (
    <div className="bg-gradient-to-br from-stone-900 to-stone-950 border border-amber-500/20 rounded-3xl p-6 shadow-xl space-y-4 relative overflow-hidden">
      {/* Decorative accent background glows */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-start gap-3 border-b border-stone-800 pb-4">
        <div className="p-2.5 bg-amber-400/10 border border-amber-400/20 text-amber-400 rounded-2xl shrink-0">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
            {t("Why DrishtiPay is Different", "दृष्टिपे क्यों अन्य ऐप से अलग है?")}
            <span className="text-[9px] bg-amber-400/15 text-amber-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold font-mono">
              Core Paradigm
            </span>
          </h3>
          <p className="text-xs text-stone-400 mt-1 leading-relaxed">
            {t(
              "Generic screen-readers and QR scanners read characters aloud. DrishtiPay understands the systemic threat context of the payment transaction.",
              "सामान्य स्क्रीन-रीडर केवल बटनों को पढ़कर सुनाते हैं। दृष्टिपे भुगतान की वित्तीय धोखाधड़ी और वास्तविक जोखिम को समझता है।"
            )}
          </p>
        </div>
      </div>

      {/* Flagship Quote Callout */}
      <div className="bg-amber-400/5 border-l-4 border-amber-400 p-4 rounded-r-xl my-4">
        <p className="text-xs md:text-sm font-extrabold text-stone-200 leading-snug">
          "{t(
            "TalkBack reads the button. DrishtiPay tells you whether pressing it will cost you money.",
            "टॉकबैक केवल बटन पढ़कर सुनाता है। दृष्टिपे बताता है कि क्या उस बटन को दबाने से आपके पैसे कट सकते हैं।"
          )}"
        </p>
      </div>

      {/* Comparative Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {/* Lookout comparison */}
        <div className="bg-stone-900/60 p-4 rounded-2xl border border-stone-800 hover:border-stone-700 transition">
          <div className="flex items-center gap-2 mb-2 text-stone-400">
            <span className="h-2 w-2 rounded-full bg-stone-500" />
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-stone-300">Lookout & Seeing AI</h4>
          </div>
          <p className="text-xs text-stone-200 mb-2 leading-relaxed">
            {lang === "HI" ? (
              <>समीप की वस्तुओं का केवल <strong>वर्णन करता है</strong>।</>
            ) : (
              <>Only <strong>describes</strong> what is visible nearby.</>
            )}
          </p>
          <details className="text-[10px] text-stone-400 cursor-pointer group mt-2">
            <summary className="font-bold uppercase tracking-wider text-[9px] text-amber-400/85 hover:text-amber-400 select-none">
              {t("Show Details", "विवरण देखें")}
            </summary>
            <p className="mt-1.5 leading-relaxed font-medium bg-stone-950/50 p-2 rounded-lg border border-stone-850/60">
              {t(
                "Parses numbers and letters, but has no concept of financial theft, overcharge mismatches, or digital scams.",
                "नंबर और अक्षरों को पढ़ता है, पर पैसे चोरी होने या फ्रॉड के पैटर्न को नहीं पहचान सकता।"
              )}
            </p>
          </details>
          <span className="text-[9px] text-stone-500 font-mono block mt-3 font-semibold">
            {t("Scope: Descriptive Vision Only", "कार्यक्षेत्र: केवल विजुअल विवरण")}
          </span>
        </div>

        {/* Traditional Spam Apps */}
        <div className="bg-stone-900/60 p-4 rounded-2xl border border-stone-800 hover:border-stone-700 transition">
          <div className="flex items-center gap-2 mb-2 text-stone-400">
            <span className="h-2 w-2 rounded-full bg-stone-500" />
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-stone-300">UPI Fraud Checkers</h4>
          </div>
          <p className="text-xs text-stone-200 mb-2 leading-relaxed">
            {lang === "HI" ? (
              <>संदेहास्पद आईडी को केवल <strong>जांचता है</strong>।</>
            ) : (
              <>Only <strong>checks</strong> known suspicious database IDs.</>
            )}
          </p>
          <details className="text-[10px] text-stone-400 cursor-pointer group mt-2">
            <summary className="font-bold uppercase tracking-wider text-[9px] text-amber-400/85 hover:text-amber-400 select-none">
              {t("Show Details", "विवरण देखें")}
            </summary>
            <p className="mt-1.5 leading-relaxed font-medium bg-stone-950/50 p-2 rounded-lg border border-stone-850/60">
              {t(
                "Queries database directories of flagged phone numbers or IDs. Fails instantly against brand-new accounts, overcharges, altered shop signs, or direct collect-request scams.",
                "फ्लैग किए गए फोन नंबरों की सूची जांचता है। नए फर्जी खातों, दुकानों पर गलत बिलिंग या डायरेक्ट पिन चोरी पर पूरी तरह विफल रहता है।"
              )}
            </p>
          </details>
          <span className="text-[9px] text-stone-500 font-mono block mt-3 font-semibold">
            {t("Scope: Static Directory Lists", "कार्यक्षेत्र: केवल डेटाबेस सूचियां")}
          </span>
        </div>

        {/* DrishtiPay Advantage */}
        <div className="bg-amber-400/5 p-4 rounded-2xl border border-amber-400/20 hover:border-amber-400/35 transition">
          <div className="flex items-center gap-2 mb-2 text-amber-400">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-amber-300">DrishtiPay Guardian</h4>
          </div>
          <p className="text-xs text-amber-300 mb-2 leading-relaxed">
            {lang === "HI" ? (
              <>भुगतान के इरादे और <strong>जोखिम को गहराई से समझता है</strong>।</>
            ) : (
              <>Intelligent core that <strong>understands payment risk</strong> and intent mismatch.</>
            )}
          </p>
          <details className="text-[10px] text-stone-400 cursor-pointer group mt-2">
            <summary className="font-bold uppercase tracking-wider text-[9px] text-amber-400 hover:text-amber-300 select-none">
              {t("Show Details", "विवरण देखें")}
            </summary>
            <p className="mt-1.5 leading-relaxed font-medium bg-stone-950/50 p-2 rounded-lg border border-stone-850/60 text-stone-300">
              {t(
                "Performs real-time cognitive correlation: compares your original verbal intent, the shop signboard, the digital registry recipient name, amount differences, and the safety of entering your PIN.",
                "वास्तविक समय में सभी कड़ियों को जोड़ता है: आपकी आवाज की इच्छा, दुकान के बोर्ड, रजिस्टर्ड मर्चेंट नाम, राशि में अंतर और पिन प्रविष्टि की सुरक्षा की जांच करता है।"
              )}
            </p>
          </details>
          <span className="text-[9px] text-amber-400 font-mono block mt-3 font-extrabold">
            {t("Scope: Full Multimodal Intent Guardian", "कार्यक्षेत्र: संपूर्ण इच्छा संरक्षक")}
          </span>
        </div>
      </div>
    </div>
  );
};
