// שכבת קול מופרדת מאחורי ממשק. כדי לחבר שירות אחר מממשים את אותן שלוש פעולות:
//   VoiceProvider { supportsSpeak, supportsListen, speak(text, {onEnd}), stopSpeaking(), listen({onResult, onEnd, onError}) -> stop() }
export class WebSpeechVoiceProvider {
  name = "web-speech";
  get supportsSpeak() { return "speechSynthesis" in window; }
  get supportsListen() { if (import.meta.env.VITE_DEMO === "1") return false; return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }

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

// קול ריאליסטי (ElevenLabs דרך /api/tts). זיהוי הדיבור נשאר Web Speech. אם השרת נכשל, חוזרים לקול הדפדפן.
export class ServerTtsVoiceProvider extends WebSpeechVoiceProvider {
  name = "elevenlabs";
  get supportsSpeak() { return true; }
  audio = null;
  seq = 0;
  speak(text, { onEnd } = {}) {
    this.stopSpeaking();
    const id = ++this.seq;
    fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) })
      .then((r) => { if (!r.ok) throw new Error("tts"); return r.blob(); })
      .then((blob) => {
        if (id !== this.seq) return;
        const a = new Audio(URL.createObjectURL(blob));
        this.audio = a;
        a.onended = a.onerror = () => { URL.revokeObjectURL(a.src); onEnd?.(); };
        return a.play();
      })
      .catch(() => { if (id === this.seq) super.speak(text, { onEnd }); });
  }
  stopSpeaking() {
    this.seq++;
    this.audio?.pause();
    this.audio = null;
    super.stopSpeaking();
  }
}

// עדיין לא ממומש: שיחת קול דו-כיוונית בזמן אמת (OpenAI Realtime / Vapi). דורש WebRTC וחיבור לסשן משותף.
export const webSpeech = new WebSpeechVoiceProvider();
export const elevenLabs = new ServerTtsVoiceProvider();
export let voiceProvider = webSpeech;
export const useServerVoice = (on) => { voiceProvider = on ? elevenLabs : webSpeech; };
