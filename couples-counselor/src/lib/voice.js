// שכבת קול מופרדת מאחורי ממשק. כדי לחבר שירות אחר מממשים את אותן שלוש פעולות:
//   VoiceProvider { supportsSpeak, supportsListen, speak(text, {onEnd}), stopSpeaking(), listen({onResult, onEnd, onError}) -> stop() }
export class WebSpeechVoiceProvider {
  name = "web-speech";
  get supportsSpeak() { return "speechSynthesis" in window; }
  get supportsListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }

  speak(text, { onEnd } = {}) {
    if (!this.supportsSpeak) return onEnd?.();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "he-IL";
    const v = speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith("he"));
    if (v) u.voice = v;
    u.rate = 0.95;
    u.onend = u.onerror = () => onEnd?.();
    speechSynthesis.speak(u);
  }
  stopSpeaking() { if (this.supportsSpeak) speechSynthesis.cancel(); }

  listen({ onResult, onEnd, onError }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = "he-IL";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => onResult(Array.from(e.results).map((r) => r[0].transcript).join(" "));
    rec.onerror = (e) => onError?.(e.error);
    rec.onend = () => onEnd?.();
    rec.start();
    return () => rec.stop();
  }
}

// נקודות חיבור עתידיות (בלי חיבור לשירות בשלב זה):
export class RealtimeVoiceProvider { constructor() { throw new Error("ElevenLabs / OpenAI Realtime / Vapi: טרם חובר"); } }

export const voiceProvider = new WebSpeechVoiceProvider();
