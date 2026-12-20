import { Sparkles } from "lucide-react";
import { EXPANDED_SCENARIOS } from "../data";
import { AppLanguage } from "../types";

interface ScenarioPresetsProps {
  handleSelectPreset: (id: string) => void;
  highContrast: boolean;
  lang: AppLanguage;
  selectedScenario: string;
}

// Preset scam scenarios for trying the app without a camera
export function ScenarioPresets({ handleSelectPreset, highContrast, lang, selectedScenario }: ScenarioPresetsProps) {
  return (
    <div className={`p-5 rounded-3xl border ${
      highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
    } space-y-3`}>
      <div className="flex items-center gap-1.5 border-b border-stone-800 pb-2">
        <Sparkles className="text-amber-400 h-4.5 w-4.5" />
        <h3 className="text-xs font-black uppercase tracking-widest text-stone-300">
          Quick Sandbox Demo presets
        </h3>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {EXPANDED_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => handleSelectPreset(scenario.id)}
            className={`p-2 rounded-xl text-left border text-[10px] font-black uppercase tracking-tight transition ${
              selectedScenario === scenario.id 
                ? "bg-amber-400 text-stone-950 border-amber-400" 
                : "bg-stone-950 hover:bg-stone-900 text-stone-400 border-stone-850"
            }`}
          >
            <span className="block truncate">{scenario.id.replace("-", " ")}</span>
            <span className="block text-[8px] opacity-75 font-normal truncate mt-0.5">
              {lang === "HI" ? scenario.titleHI : scenario.titleEN}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
