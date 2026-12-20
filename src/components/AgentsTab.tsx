import { RefreshCw, Cpu } from "lucide-react";
import { AgentTraceLog } from "../types";

interface AgentsTabProps {
  highContrast: boolean;
  agentTraceLogs: AgentTraceLog[];
}

export function AgentsTab({ highContrast, agentTraceLogs }: AgentsTabProps) {
  return (
    <div className={`p-6 rounded-3xl border ${
      highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
    } space-y-6 animate-fade-in`}>

      <div className="flex justify-between items-start border-b border-stone-800 pb-4 flex-col sm:flex-row gap-3">
        <div>
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2">
            <Cpu className="text-amber-400 h-6 w-6" />
            Autonomous Multi-Agent Collaboration Panel
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
            DrishtiPay employs dedicated agent routines to handle vision, semantic intent mismatch, registry spoof checks, and family notification systems.
          </p>
        </div>
        <div className="bg-stone-950 border border-stone-800 px-3 py-1 rounded-xl text-xs text-stone-400 font-bold font-mono">
          iAPI Control Active
        </div>
      </div>

      {/* Microagent roles breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-xs text-amber-400 uppercase tracking-wider mb-2">Agent 1: Vision Parser OCR</h3>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Uses multi-modal reasoning to scan storefront boards, physical cash bills, and digital UPI terminal overlay screens.
            </p>
          </div>
          <span className="text-[10px] text-stone-500 mt-3 font-mono">Capability: Text extraction</span>
        </div>

        <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-xs text-emerald-400 uppercase tracking-wider mb-2">Agent 2: Intent Auditor</h3>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Compares verbal intended pricing against extracted OCR digital parameters to audit overcharge typos instantly.
            </p>
          </div>
          <span className="text-[10px] text-stone-500 mt-3 font-mono">Capability: Semantics auditor</span>
        </div>

        <div className="bg-stone-950 p-4 rounded-2xl border border-stone-850 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-xs text-rose-400 uppercase tracking-wider mb-2">Agent 3: Fraud Guardian</h3>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Flags UPI PIN requests on claim screens, detects spoofed stickers, and coordinates family emergency SMS dispatches.
            </p>
          </div>
          <span className="text-[10px] text-stone-500 mt-3 font-mono">Capability: Threat response</span>
        </div>
      </div>

      {/* Coordinated trace timeline logs */}
      <div className="bg-stone-950 p-5 rounded-2xl border border-stone-850">
        <h3 className="text-xs uppercase font-black text-stone-400 tracking-wider mb-4 flex items-center gap-1.5">
          <RefreshCw className="h-3.5 w-3.5 text-amber-400 animate-spin" />
          Live Agent Collaboration Trace Logs
        </h3>

        {agentTraceLogs.length === 0 ? (
          <div className="text-center py-10 text-stone-600 space-y-2">
            <Cpu className="h-9 w-9 mx-auto" />
            <p className="text-xs font-semibold">No active log files. Run a safety scan to see live coordination.</p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {agentTraceLogs.map((log, idx) => (
              <div key={idx} className="flex gap-4 items-start border-b border-stone-850 pb-3 last:border-0 last:pb-0">
                <span className="text-[10px] text-stone-500 font-mono shrink-0 mt-0.5">{log.timestamp}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`font-black text-xs ${
                      log.agentName.includes("Vision") ? "text-amber-400" : log.agentName.includes("Gemma") || log.agentName.includes("Intent") ? "text-emerald-400" : "text-rose-400"
                    }`}>
                      [{log.agentName}]
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                      log.status === "danger" ? "bg-rose-950 text-rose-400" : log.status === "warning" ? "bg-amber-950 text-amber-400" : "bg-emerald-950 text-emerald-400"
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-xs text-stone-300 mt-1 leading-normal font-medium">{log.action}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
