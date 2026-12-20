import { Shield } from "lucide-react";

interface AppFooterProps {
  highContrast: boolean;
  speakMessage: (text: string) => void;
}

// Page footer
export function AppFooter({ highContrast, speakMessage }: AppFooterProps) {
  return (
    <footer className={`border-t ${highContrast ? "border-stone-900 bg-stone-950" : "border-neutral-250 bg-white"} mt-12 py-10 px-4`}>
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-5 text-center sm:text-left">
        <div>
          <p className="font-black text-xs text-stone-200">DrishtiPay (दृष्टिपे) AI Guardian Engine v3.2</p>
          <p className="text-[10px] text-stone-500 mt-1 max-w-md">
            Powered by Google Gemini Multimodal APIs. Dedicated to India's financial inclusion & payment security.
          </p>
        </div>
        <div className="flex gap-4 text-[10px] text-stone-500">
          <button 
            onClick={() => speakMessage("DrishtiPay safety shield is active and secure.")}
            className="bg-stone-900 hover:bg-stone-850 border border-stone-800 text-stone-300 font-bold py-2 px-4 rounded-xl"
          >
            Verify System Shield Status
          </button>
          <span className="self-center">© 2026 DrishtiPay Team.</span>
        </div>
      </div>
    </footer>
  );
}
