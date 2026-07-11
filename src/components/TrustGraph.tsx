import React from "react";
import { User, Store, QrCode, Smartphone, Key, Shield, ArrowRight, CheckCircle2, AlertTriangle, XCircle, Keyboard } from "lucide-react";
import { TrustChainStatus } from "../types";

interface TrustGraphProps {
  status: TrustChainStatus;
  lang: string;
}

export const TrustGraph: React.FC<TrustGraphProps> = ({ status, lang }) => {
  const nodes = [
    {
      id: "intent",
      label: lang === "HI" ? "उपयोगकर्ता इच्छा" : lang === "KN" ? "ಬಳಕೆದಾರ ಉದ್ದೇಶ" : "User Intent",
      ok: status.intentOk,
      icon: User,
      desc: lang === "HI" ? "आपके द्वारा सोची गई राशि" : "What you intended to pay",
    },
    {
      id: "userTyped",
      label: lang === "HI" ? "टाइप की गई राशि" : lang === "KN" ? "ನಿಮ್ಮ ಇನ್‌ಪುಟ್" : "Your Input",
      ok: status.userTypedOk !== false,
      icon: Keyboard,
      desc: lang === "HI" ? "आपके द्वारा दर्ज राशि" : "Amount you typed yourself",
    },
    {
      id: "shop",
      label: lang === "HI" ? "दुकान बोर्ड" : lang === "KN" ? "ಅಂಗಡಿ ಬೋರ್ಡ್" : "Shop Sign",
      ok: status.shopOk,
      icon: Store,
      desc: lang === "HI" ? "दुकान का वास्तविक नाम" : "Physical merchant signage",
    },
    {
      id: "qr",
      label: lang === "HI" ? "क्यूआर मालिक" : lang === "KN" ? "ಕ್ಯೂಆರ್ ಮಾಲೀಕ" : "QR Owner",
      ok: status.qrOk,
      icon: QrCode,
      desc: lang === "HI" ? "बैंक खाते का पंजीकृत नाम" : "Bank registered QR name",
    },
    {
      id: "screen",
      label: lang === "HI" ? "यूपीआई स्क्रीन" : lang === "KN" ? "ಯುಪಿಐ ಸ್ಕ್ರೀನ್" : "UPI Screen",
      ok: status.amountOk,
      icon: Smartphone,
      desc: lang === "HI" ? "दिखाई गई राशि" : "Amount shown on screen",
    },
    {
      id: "pin",
      label: lang === "HI" ? "पिन कार्रवाई" : lang === "KN" ? "ಪಿನ್ ಕ್ರಮ" : "PIN Action",
      ok: status.pinOk,
      icon: Key,
      desc: lang === "HI" ? "पिन अनुरोध की वैधता" : "Is entering PIN safe?",
    },
    {
      id: "guardian",
      label: lang === "HI" ? "अभिभावक कवच" : lang === "KN" ? "ರಕ್ಷಕ ಕವಚ" : "Guardian Shield",
      ok: status.guardianConnected,
      icon: Shield,
      desc: lang === "HI" ? "सुरक्षा संपर्क से जुड़ाव" : "Emergency contact link",
    },
  ];

  return (
    <div className="bg-stone-900/90 border border-stone-800/80 rounded-2xl p-4 md:p-5 shadow-inner">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-4.5 w-4.5 text-amber-400" />
        <h4 className="text-xs font-black uppercase tracking-widest text-stone-200">
          {lang === "HI" ? "एआई सुरक्षा ट्रस्ट चेन ग्राफ़" : lang === "KN" ? "ಎಐ ಸುರಕ್ಷತಾ ಟ್ರಸ್ಟ್ ಚೈನ್ ಗ್ರಾಫ್" : "DrishtiPay Trust-Chain Verification Graph"}
        </h4>
      </div>

      {/* Horizontal Graph layout for desktop, vertical stack for mobile */}
      <div className="hidden lg:flex items-center justify-between gap-2 py-3 px-1 overflow-x-auto">
        {nodes.map((node, idx) => {
          const Icon = node.icon;
          return (
            <React.Fragment key={node.id}>
              {/* Node Card */}
              <div 
                className={`flex flex-col items-center p-3 rounded-xl border w-28 text-center transition-all duration-300 relative ${
                  node.ok 
                    ? "bg-emerald-950/40 border-emerald-500/45 text-emerald-200" 
                    : "bg-rose-950/40 border-rose-500 text-rose-200"
                }`}
              >
                <div className={`p-2 rounded-lg mb-1.5 ${node.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-black tracking-tight block truncate w-full">{node.label}</span>
                
                {/* Visual Ok indicator */}
                <div className="absolute -top-1.5 -right-1.5">
                  {node.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 fill-stone-950" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 fill-stone-950 animate-pulse" />
                  )}
                </div>
              </div>

              {/* Connecting Line */}
              {idx < nodes.length - 1 && (
                <div className="flex items-center">
                  <ArrowRight className={`h-4 w-4 ${node.ok && nodes[idx+1].ok ? "text-emerald-500/50" : "text-rose-500/50"}`} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Grid or Stack for Tablet & Mobile accessibility */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:hidden gap-3">
        {nodes.map((node) => {
          const Icon = node.icon;
          return (
            <div 
              key={node.id}
              className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-300 ${
                node.ok 
                  ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300" 
                  : "bg-rose-950/25 border-rose-500/50 text-rose-300"
              }`}
            >
              <div className={`p-2 rounded-lg ${node.ok ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-black tracking-tight block leading-tight">{node.label}</span>
                <span className="text-[8px] opacity-70 block truncate mt-0.5">{node.desc}</span>
              </div>
              <div className="ml-auto shrink-0">
                {node.ok ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
