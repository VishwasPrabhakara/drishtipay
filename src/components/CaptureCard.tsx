import React from "react";
import { Camera, Upload, Eye, Trash2, ShieldCheck } from "lucide-react";

interface CaptureCardProps {
  cameraError: string | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  captureSnapshot: () => void;
  highContrast: boolean;
  intendedAmount: string;
  intendedRecipient: string;
  isCameraActive: boolean;
  isDirecting: boolean;
  runSafetyScan: () => Promise<void>;
  runVoiceDirector: () => void;
  scanning: boolean;
  setSelectedScenario: React.Dispatch<React.SetStateAction<string>>;
  setUploadedImage: React.Dispatch<React.SetStateAction<string | null>>;
  speakMessage: (text: string) => void;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  stopVoiceDirector: () => void;
  t: (key: string, defaultEn: string) => string;
  uploadedImage: string | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

// Step 2: photograph or upload the UPI screen / QR
export function CaptureCard({ cameraError, canvasRef, captureSnapshot, highContrast, intendedAmount, intendedRecipient, isCameraActive, isDirecting, runSafetyScan, runVoiceDirector, scanning, setSelectedScenario, setUploadedImage, speakMessage, startCamera, stopCamera, stopVoiceDirector, t, uploadedImage, videoRef }: CaptureCardProps) {
  return (
    <div className={`p-5 rounded-3xl border ${
      highContrast ? "bg-stone-900 border-stone-800" : "bg-white border-neutral-200 shadow-sm"
    } space-y-4`}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-full bg-amber-400 flex items-center justify-center text-stone-950 font-black text-xs">2</div>
          <h2 className="text-sm font-black uppercase tracking-wider">
            {t("step2Header", "2. Frame Store Board & QR")}
          </h2>
        </div>

        {isCameraActive && (
          <button
            onClick={stopCamera}
            className="text-[10px] bg-stone-950 hover:bg-stone-850 text-rose-400 border border-stone-800 px-2 py-1 rounded"
          >
            Turn Off Camera
          </button>
        )}
      </div>

      {/* Live video frame or snapshot review box */}
      <div className="relative aspect-video rounded-2xl bg-stone-950 overflow-hidden border border-stone-800 flex flex-col items-center justify-center">

        {isCameraActive ? (
          <>
            <video 
              ref={videoRef} 
              className="w-full h-full object-cover" 
              playsInline 
              muted 
            />
            <div className="absolute bottom-4 left-0 right-0 px-6 flex justify-center">
              <button
                onClick={captureSnapshot}
                className="bg-amber-400 hover:bg-amber-500 text-stone-950 font-black py-3 px-6 rounded-xl text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg focus:outline-none focus:ring-4 focus:ring-amber-400"
              >
                📸 Snap Checkout Frame
              </button>
            </div>
          </>
        ) : uploadedImage ? (
          <div className="w-full h-full flex flex-col items-center justify-center relative p-4">
            {uploadedImage.startsWith("preset_image_") ? (
              <div className="text-center p-6 space-y-2 bg-stone-900 border border-stone-850 rounded-xl max-w-sm">
                <Eye className="h-8 w-8 text-amber-400 mx-auto animate-pulse" />
                <h4 className="font-bold text-stone-200 text-xs">Simulated Preset Active</h4>
                <p className="text-[10px] text-stone-400">
                  Loaded mockup checkout frame of "{intendedRecipient}" showing ₹{intendedAmount} expected value.
                </p>
              </div>
            ) : (
              <img 
                src={uploadedImage} 
                alt="Captured snap" 
                className="max-h-full max-w-full object-contain" 
              />
            )}

            <button
              onClick={() => setUploadedImage(null)}
              className="absolute top-3 right-3 bg-stone-950/80 border border-stone-800 p-2 rounded-lg text-stone-400 hover:text-white"
              title="Delete image"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="p-6 text-center space-y-4 max-w-sm">
            <div className="flex gap-2 justify-center">
              <button
                onClick={startCamera}
                className="bg-stone-900 border border-stone-800 hover:bg-stone-850 hover:border-stone-750 text-white font-black px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow"
              >
                <Camera className="h-4 w-4 text-amber-400" /> Start Camera
              </button>

              <label className="bg-stone-900 border border-stone-800 hover:bg-stone-850 hover:border-stone-750 text-white font-black px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 shadow cursor-pointer">
                <Upload className="h-4 w-4 text-amber-400" /> Upload File
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        setUploadedImage(reader.result as string);
                        setSelectedScenario("");
                        speakMessage("Receipt image loaded successfully.");
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            </div>

            <p className="text-[10px] text-stone-400 italic">
              {t("uploadHint", "Hold camera steady over shop stand to parse name and amount.")}
            </p>
          </div>
        )}

      </div>

      {cameraError && (
        <p className="text-xs text-rose-500 font-medium leading-normal bg-rose-950/20 p-3 rounded-xl border border-rose-950">
          {cameraError}
        </p>
      )}

      {/* Live Alignment tool voice indicator */}
      <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-850 flex items-center justify-between gap-3 flex-col sm:flex-row">
        <div className="min-w-0">
          <span className="text-[9px] bg-amber-400/10 border border-amber-400/20 text-amber-400 px-2 py-0.5 rounded-full font-black uppercase tracking-widest font-mono">
            Voice Director
          </span>
          <p className="text-xs text-stone-300 font-extrabold mt-1 truncate">
            {isDirecting ? "🚨 Active guidance running..." : "Vocal assistant offline."}
          </p>
        </div>
        <button
          onClick={isDirecting ? stopVoiceDirector : runVoiceDirector}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition ${
            isDirecting 
              ? "bg-rose-950 hover:bg-rose-900 text-rose-400 border border-rose-900/40" 
              : "bg-amber-400 hover:bg-amber-500 text-stone-950 shadow"
          }`}
        >
          {isDirecting ? "STOP" : "START AUDIT GUIDE"}
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* RUN SCAN ACTION */}
      <button
        onClick={runSafetyScan}
        disabled={scanning || !uploadedImage}
        className={`w-full py-4 rounded-2xl font-black text-sm shadow-lg transition flex items-center justify-center gap-3 focus:outline-none ${
          !uploadedImage 
            ? "bg-stone-800 text-stone-500 border border-stone-750 cursor-not-allowed" 
            : scanning 
              ? "bg-amber-400 text-stone-950 opacity-80 cursor-wait animate-pulse" 
              : "bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 hover:brightness-105 active:scale-[0.98] focus:ring-4 focus:ring-amber-500"
        }`}
      >
        <ShieldCheck className="h-5.5 w-5.5 text-stone-950 shrink-0" />
        {scanning ? t("scanningInProgress", "DRISHTIPAY AI SECURING UPI...") : t("runScanButton", "RUN AI SAFETY SCAN")}
      </button>
    </div>
  );
}
