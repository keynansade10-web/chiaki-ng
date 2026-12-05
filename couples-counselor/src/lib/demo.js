// גרסת הדגמה סטטית: בלי שרת ובלי AI. תשובות מתוכנתות שמשתמשות בשמות ובתשובות השאלון.
import { detectSafetyRisk, SAFETY_REPLY } from "../../server/safety.js";

const pick = (g, m, f, o) => (g === "male" ? m : g === "female" ? f : o);
const clip = (s, n = 90) => { s = (s || "").trim().replace(/\s+/g, " "); return s.length > n ? s.slice(0, n) + "…" : s; };

import { platform, liveChat, liveSummary } from "./platform.js";
import { usePlatformVoice } from "./voice.js";

export const demoStatus = async () => {
  const c = await platform();
  if (c.tts || c.dictation) usePlatformVoice(c);
  return { provider: c.sample ? "claude" : "mock", tts: false, avatar: false, n8n: false, demo: true, live: !!c.sample, voice: !!(c.tts || c.dictation) };
};

export async function demoChat(s) {
  const c = await platform();
  if (c.sample) return liveChat(c.sample, s);
  await new Promise((r) => setTimeout(r, 900));
  const last = [...s.messages].reverse().find((m) => m.role === "user");
  if (last && detectSafetyRisk(last.content)) return { reply: SAFETY_REPLY, safety: true };
  const turn = s.messages.filter((m) => m.role === "user").length;
  const me = s.participants.find((p) => p.id === last.speakerId) || s.participants[0];
  const other = s.participants.find((p) => p.id !== me.id) || me;
  const a = s.answers?.[me.id] || {};
  const g = me.gender;
  const t = [
    `${me.name}, תודה ששיתפת. לפני שנמשיך: ${pick(g, "איך אתה מרגיש", "איך את מרגישה", "איך מרגיש/ה")} ברגע הזה, כשאתם מדברים על זה?`,
    a.good_moment ? `${me.name}, כתבת בשאלון שרגע שאת/ה זוכר/ת לטובה הוא: "${clip(a.good_moment)}". מה היה בו שגרם לך להרגיש קרוב/ה?` : `${me.name}, ספר/י לי על רגע טוב שאתם זוכרים מהקשר. מה היה בו?`,
    `${other.name}, שמעת את ${me.name}. לפני שתגיב/י: מה נגע בך במה שנאמר? שאלה אחת, בלי להגן על עצמך.`,
    a.wants_understood ? `${me.name}, כתבת שחשוב לך ש${other.name} יבין/תבין: "${clip(a.wants_understood)}". איך זה היה נשמע אם ${other.name} היה מחזיר לך את זה במילים שלו?` : `${me.name}, מה הכי חשוב לך ש${other.name} יבין עליך?`,
    `ויכוח על "מי צודק" דומה למשיכה בשני קצוות של חבל: שניכם מותשים והחבל לא זז. במקום זה, ${me.name}, מה ${pick(g, "היית צריך", "היית צריכה", "היית צריך/ה")} באותו רגע?`,
  ];
  return { reply: t[(turn - 1) % t.length] + "\n(גרסת הדגמה: תשובה מתוכנתת)", safety: false };
}

export async function demoSummary(s) {
  const c = await platform();
  if (c.sample) return liveSummary(c.sample, s);
  await new Promise((r) => setTimeout(r, 1200));
  const requests = {};
  for (const p of s.participants) {
    const a = s.answers?.[p.id] || {};
    const other = s.participants.find((x) => x.id !== p.id)?.name || "";
    requests[p.name] = [a.wants_understood ? `שתבינו: ${clip(a.wants_understood, 80)}` : `להרגיש שרואים אותי`, `שיקשיבו בלי לקטוע, ${other ? "ושל" + other + " גם" : ""}`.replace(", ושל" + other + " גם", "")];
  }
  return {
    topics: ["תחושת ניתוק והיעדר הקשבה", "רצון להבין ולהיות מובנים", "רגעים טובים שאפשר לחזור אליהם"],
    requests,
    exercise: "הערב, עשר דקות בלי מסכים: כל אחד מספר רגע אחד מהיום שבו הרגיש קרוב, והשני רק מקשיב ואומר 'שמעתי אותך', בלי להסביר ובלי להתגונן. אחר כך מתחלפים.",
  };
}
