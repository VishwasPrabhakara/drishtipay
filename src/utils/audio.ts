/**
 * DrishtiPay Auditory Feedback Utility
 * Uses Web Audio API for high-fidelity signal beeps (Safe, Warning, Danger)
 * and Web Speech API for accessible screen reading.
 */

class AudioController {
  private ctx: AudioContext | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Play a pleasant double-chime for SAFE payments
  playSafeBeep() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // First high chime
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(523.25, now); // C5
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.15, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      // Second even higher chime slightly delayed
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(659.25, now + 0.15); // E5
      gain2.gain.setValueAtTime(0, now + 0.15);
      gain2.gain.linearRampToValueAtTime(0.15, now + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.45);
    } catch (e) {
      console.error("Failed to play safe audio beep", e);
    }
  }

  // Play a cautionary warning tone
  playWarningBeep() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(329.63, now); // E4
      osc.frequency.linearRampToValueAtTime(392.00, now + 0.15); // G4
      osc.frequency.linearRampToValueAtTime(329.63, now + 0.3);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      console.error("Failed to play warning audio beep", e);
    }
  }

  // Play an urgent alarm for DANGER payments
  playDangerBeep() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // Pulse 1
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(150, now);
      osc1.frequency.linearRampToValueAtTime(120, now + 0.2);
      
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.25, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.25);

      // Pulse 2
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = "sawtooth";
      osc2.frequency.setValueAtTime(150, now + 0.3);
      osc2.frequency.linearRampToValueAtTime(120, now + 0.5);
      
      gain2.gain.setValueAtTime(0, now + 0.3);
      gain2.gain.linearRampToValueAtTime(0.25, now + 0.35);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.3);
      osc2.stop(now + 0.55);
    } catch (e) {
      console.error("Failed to play danger audio beep", e);
    }
  }

  // Text-To-Speech function using browser native SpeechSynthesis
  speak(text: string, rate: number = 1.0, langCode: string = "EN", onStart?: () => void, onEnd?: () => void) {
    try {
      this.stopSpeaking();

      if (!window.speechSynthesis) {
        console.warn("Speech synthesis not supported in this browser.");
        return;
      }

      this.currentUtterance = new SpeechSynthesisUtterance(text);
      this.currentUtterance.rate = rate; // Speed control
      this.currentUtterance.pitch = 1.0;
      
      const voices = window.speechSynthesis.getVoices();
      const targetLang = (langCode || "EN").toLowerCase();
      
      // Attempt to find a native voice matching the language code (e.g., hi, kn, ta, te, mr, bn, gu, ml)
      let preferredVoice = voices.find(v => {
        const vl = v.lang.toLowerCase();
        return vl.startsWith(targetLang) || vl.includes("-" + targetLang) || vl.includes(targetLang + "-");
      });
      
      if (!preferredVoice) {
        // Indian English fallback as closest general voice, or standard English voice
        preferredVoice = voices.find(v => 
          v.lang.includes("en-IN") || v.name.includes("India") || v.lang.includes("en-GB")
        ) || voices.find(v => v.lang.startsWith("en"));
      }
      
      if (preferredVoice) {
        this.currentUtterance.voice = preferredVoice;
        this.currentUtterance.lang = preferredVoice.lang;
      } else {
        // Suffix mapping
        const langMap: Record<string, string> = {
          EN: "en-IN",
          HI: "hi-IN",
          KN: "kn-IN",
          TA: "ta-IN",
          TE: "te-IN",
          MR: "mr-IN",
          BN: "bn-IN",
          GU: "gu-IN",
          ML: "ml-IN"
        };
        this.currentUtterance.lang = langMap[langCode.toUpperCase()] || "en-IN";
      }

      if (onStart) this.currentUtterance.onstart = onStart;
      if (onEnd) this.currentUtterance.onend = onEnd;

      window.speechSynthesis.speak(this.currentUtterance);
    } catch (e) {
      console.error("Failed to speak text", e);
    }
  }

  stopSpeaking() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioService = new AudioController();
