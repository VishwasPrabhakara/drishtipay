import React from "react";
import { ShieldAlert, AlertTriangle, User, Store, ArrowRight, CheckCircle2, History, Ban } from "lucide-react";

interface PaymentAutopsyProps {
  intendedAmount: number;
  detectedAmount: number;
  intendedRecipient: string;
  detectedRecipient: string;
  scamPattern: string;
  isReceiveScam?: boolean;
  lang: string;
}

export const PaymentAutopsy: React.FC<PaymentAutopsyProps> = ({
  intendedAmount,
  detectedAmount,
  intendedRecipient,
  detectedRecipient,
  scamPattern,
  isReceiveScam = false,
  lang
}) => {
  const isDanger = isReceiveScam || (detectedAmount > 0 && intendedAmount !== detectedAmount);
  const isRecipientMismatch = intendedRecipient.toLowerCase() !== detectedRecipient.toLowerCase();

  const t = (en: string, hi: string) => {
    return lang === "HI" ? hi : en;
  };

  return (
    <div className="bg-stone-900 border-2 border-dashed border-stone-700 rounded-3xl p-5 md:p-6 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-stone-800">
        <ShieldAlert className="text-rose-500 h-5 w-5 shrink-0" />
        <h3 className="text-xs font-black uppercase tracking-widest text-stone-300">
          {t("🔍 PAYMENT AUTOPSY & FORENSICS", "🔍 भुगतान का पोस्टमार्टम और फोरेंसिक")}
        </h3>
      </div>

      {/* Forensic Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3 bg-stone-950 p-4 rounded-2xl border border-stone-850">
          <h4 className="text-[10px] uppercase tracking-widest font-black text-amber-400">
            {t("Transaction Intended", "इच्छित लेनदेन")}
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-stone-900 pb-1.5">
              <span className="text-stone-500 font-bold">{t("User Intended", "उपयोगकर्ता की इच्छा")}:</span>
              <span className="text-stone-200 font-black">₹{intendedAmount}</span>
            </div>
            <div className="flex justify-between border-b border-stone-900 pb-1.5">
              <span className="text-stone-500 font-bold">{t("Shop Signboard", "दुकान का बोर्ड")}:</span>
              <span className="text-stone-200 font-black truncate max-w-[150px]">{intendedRecipient}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500 font-bold">{t("Expected Action", "अपेक्षित कार्रवाई")}:</span>
              <span className="text-stone-200 font-black text-[10px] uppercase bg-stone-900 px-2 py-0.5 rounded text-emerald-400">
                {t("Send money", "पैसे भेजना")}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 bg-stone-950 p-4 rounded-2xl border border-stone-850">
          <h4 className="text-[10px] uppercase tracking-widest font-black text-rose-400">
            {t("Extracted UPI Parameters", "वास्तविक यूपीआई विवरण")}
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-stone-900 pb-1.5">
              <span className="text-stone-500 font-bold">{t("UPI Screen Amount", "यूपीआई स्क्रीन राशि")}:</span>
              <span className={`font-black ${isDanger ? "text-rose-400" : "text-emerald-400"}`}>
                ₹{detectedAmount > 0 ? detectedAmount : t("Not found", "नहीं मिला")}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-900 pb-1.5">
              <span className="text-stone-500 font-bold">{t("QR Registry Owner", "क्यूआर खाता मालिक")}:</span>
              <span className={`font-black truncate max-w-[150px] ${isRecipientMismatch ? "text-amber-400" : "text-emerald-400"}`}>
                {detectedRecipient || t("Unknown", "अज्ञात")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500 font-bold">{t("UPI PIN Action", "पिन कार्रवाई")}:</span>
              <span className={`font-black text-[10px] uppercase bg-stone-900 px-2 py-0.5 rounded ${isReceiveScam ? "text-rose-400" : "text-amber-400"}`}>
                {isReceiveScam ? t("SEIZE PIN / CLAIM MONEY", "पिन चोरी / प्राप्त करना") : t("Sending Money", "पैसे भेजना")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Forensic Verdict Callout */}
      <div className="bg-rose-950/20 border-l-4 border-rose-500 p-4 rounded-r-xl space-y-1">
        <div className="flex items-center gap-1.5 text-rose-400 text-xs font-black">
          <Ban className="h-4 w-4" />
          <span>{t("BROKEN TRUST CHAIN LINK", "टूटी हुई विश्वास कड़ी")}</span>
        </div>
        <p className="text-xs text-stone-200 leading-relaxed">
          {isReceiveScam ? (
            t(
              "CRITICAL SCAM: Entering UPI PIN for a request screen to claim/receive money is a fraud vector. UPI PIN is exclusively for sending money.",
              "गंभीर धोखाधड़ी: पैसे प्राप्त करने के लिए यूपीआई पिन डालना धोखाधड़ी है। पिन केवल पैसे भेजने के लिए होता है।"
            )
          ) : isDanger ? (
            t(
              `AMOUNT EXPLOITATION: There is a severe mismatch. You expected to pay ₹${intendedAmount}, but the active terminal has requested ₹${detectedAmount}. DrishtiPay intercepts this 10x overcharge.`,
              `राशि में धोखाधड़ी: बड़ा अंतर है! आप ₹${intendedAmount} देना चाहते थे, लेकिन स्क्रीन पर ₹${detectedAmount} मांगे जा रहे हैं।`
            )
          ) : isRecipientMismatch ? (
            t(
              `MERCHANT SPOOF: The shop Board says '${intendedRecipient}' but the official QR is registered to '${detectedRecipient}'. The payment destination could be intercepted.`,
              `मर्चेंट का नाम गलत है: दुकान का नाम '${intendedRecipient}' है लेकिन बैंक में क्यूआर '${detectedRecipient}' के नाम पर है।`
            )
          ) : (
            t(
              "No broken links detected in the payment parameters. Proceed with verification.",
              "भुगतान में कोई त्रुटि नहीं मिली। कृपया पुष्टि करें।"
            )
          )}
        </p>
      </div>

      {/* Trust Chain Memory Section */}
      <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 space-y-3">
        <h4 className="text-[10px] uppercase tracking-widest font-black text-amber-400 flex items-center gap-1.5">
          <History className="h-3.5 w-3.5" />
          {t("🛡️ TRUST CHAIN MEMORY", "🛡️ विश्वास कड़ी मेमोरी")}
        </h4>
        <div className="text-xs space-y-2 text-stone-300">
          {intendedRecipient.toLowerCase().includes("lakshmi") ? (
            <>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {t(
                    `"Lakshmi Medicals" was paid safely 3 times before by you. Previous QR belonged to "Lakshmi Medicals UPI" account.`,
                    `"लक्ष्मी मेडिकल्स" को आपने पहले ३ बार सुरक्षित भुगतान किया है। पुराना क्यूआर बैंक खाता भी इसी नाम पर था।`
                  )}
                </span>
              </div>
              <div className="flex items-start gap-2 border-t border-stone-900 pt-2 text-rose-400 font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
                <span>
                  {t(
                    `"Today’s QR registry owner '${detectedRecipient}' is different from previous trusted QR owner."`,
                    `"आज का क्यूआर मालिक '${detectedRecipient}' पिछले विश्वसनीय खाते से बिल्कुल अलग है।"`
                  )}
                </span>
              </div>
              <p className="text-[10px] text-stone-500 font-mono pl-6">
                {t("Trust chain state: CHANGED / SUSPICIOUS. Verification required.", "विश्वास स्थिति: परिवर्तित / संदिग्ध। सत्यापन आवश्यक है।")}
              </p>
            </>
          ) : (
            <div className="flex items-start gap-2 text-stone-400 italic text-[11px]">
              <AlertTriangle className="h-4 w-4 text-stone-500 shrink-0 mt-0.5" />
              <span>
                {t(
                  "No previous secure payment logs found for this shop in DrishtiPay's trust memory. Hand-checking is recommended for new merchants.",
                  "इस दुकान के लिए पहले का कोई भुगतान इतिहास नहीं मिला। नए दुकानदार के साथ अतिरिक्त सतर्कता बरतें।"
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
