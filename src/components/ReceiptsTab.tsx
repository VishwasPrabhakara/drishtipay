import React from "react";
import { Clock, FileText, Search, Trash2 } from "lucide-react";
import { SpokenReceipt } from "../types";

interface ReceiptsTabProps {
  highContrast: boolean;
  receipts: SpokenReceipt[];
  setReceipts: React.Dispatch<React.SetStateAction<SpokenReceipt[]>>;
  filteredReceipts: SpokenReceipt[];
  searchReceiptQuery: string;
  setSearchReceiptQuery: React.Dispatch<React.SetStateAction<string>>;
  deleteReceipt: (id: string, e: React.MouseEvent) => void;
  playReceiptSpokenNotes: (rcpt: SpokenReceipt) => void;
  speakMessage: (text: string) => void;
}

export function ReceiptsTab({ highContrast, receipts, setReceipts, filteredReceipts, searchReceiptQuery, setSearchReceiptQuery, deleteReceipt, playReceiptSpokenNotes, speakMessage }: ReceiptsTabProps) {
  return (
    <div className={`p-6 rounded-3xl border ${
      highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
    } space-y-5`}>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-stone-800/85">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Clock className="text-amber-400 h-5.5 w-5.5" /> Spoken Receipts History Journal
          </h2>
          <p className="text-xs text-stone-400 mt-1 max-w-xl leading-relaxed">
            Locally archived voice receipts of verified or blocked checkouts. Replay safety results anytime.
          </p>
        </div>

        {receipts.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm("Clear all logs permanently?")) {
                setReceipts([]);
                localStorage.removeItem("drishtipay_receipts_v3");
                speakMessage("Cleared receipt history logs.");
              }
            }}
            className="bg-rose-950/45 hover:bg-rose-950 border border-rose-900/50 hover:border-rose-600 px-3.5 py-1.5 text-rose-300 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition"
          >
            <Trash2 className="h-4 w-4" /> Clear History
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2">
          <Search className="h-4 w-4 text-stone-500" />
        </span>
        <input 
          type="text"
          value={searchReceiptQuery}
          onChange={(e) => setSearchReceiptQuery(e.target.value)}
          className={`w-full pl-9 pr-4 py-3 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none ${
            highContrast ? "bg-stone-950 border border-stone-800 text-white" : "bg-neutral-50 border-neutral-350 text-neutral-800"
          }`}
          placeholder="Search logs by merchant registry or amount..."
        />
      </div>

      {filteredReceipts.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="h-14 w-14 bg-stone-950 rounded-full flex items-center justify-center mx-auto border border-stone-850 text-stone-600">
            <FileText className="h-6 w-6" />
          </div>
          <h4 className="font-bold text-stone-300 text-xs uppercase">No Receipt Records Found</h4>
          <p className="text-[10px] text-stone-500 max-w-xs mx-auto">
            Execute safe payments or block scams in the home scan tab, then press "Save Spoken Receipt".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReceipts.map((rcpt) => (
            <div
              key={rcpt.id}
              onClick={() => playReceiptSpokenNotes(rcpt)}
              className={`p-4 rounded-2xl border text-left cursor-pointer transition focus-within:ring-2 focus-within:ring-amber-500 group relative ${
                highContrast 
                  ? "bg-stone-950 border-stone-850 hover:border-amber-400/50 hover:bg-stone-900" 
                  : "bg-neutral-50 border-neutral-200 hover:border-amber-500/50 hover:bg-white"
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase border ${
                  rcpt.status === "SAFE" 
                    ? "bg-emerald-950 border-emerald-800 text-emerald-400" 
                    : rcpt.status === "WARNING"
                      ? "bg-amber-950 border-amber-800 text-amber-400"
                      : "bg-rose-950 border-rose-800 text-rose-400"
                }`}>
                  {rcpt.status} VERIFIED
                </span>
                <button
                  onClick={(e) => deleteReceipt(rcpt.id, e)}
                  className="text-stone-500 hover:text-rose-400 p-1 rounded transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Delete log"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3">
                <span className="text-[9px] text-stone-500 font-bold block">{rcpt.timestamp}</span>
                <h4 className="text-sm font-black text-stone-200 group-hover:text-amber-400 truncate mt-0.5">
                  {rcpt.recipient}
                </h4>
                <p className="text-lg font-black text-amber-400 mt-1">₹{rcpt.amount}</p>

                {rcpt.verdict && (
                  <p className="text-[10px] text-rose-400 font-bold mt-1.5 leading-normal">
                    ⚠️ {rcpt.verdict.scamPattern} Detected
                  </p>
                )}

                <span className="text-[9px] text-stone-500 block mt-2 font-semibold">
                  🔊 Tap log card to hear verification readout aloud.
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
