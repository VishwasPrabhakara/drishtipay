import { CheckCircle2, AlertTriangle, XOctagon, Cpu } from "lucide-react";

interface SafetyGuideTabProps {
  highContrast: boolean;
  t: (key: string, defaultEn: string) => string;
}

export function SafetyGuideTab({ highContrast, t }: SafetyGuideTabProps) {
  return (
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
  );
}
