// יכולות הפלטפורמה של דף ה-artifact: sample (Claude אמיתי), dictation (הקלטה לטקסט), tts (קול).
// מחוץ ל-artifact כל אלה null, והאפליקציה חוזרת להדגמה מתוכנתת.
import { buildSystemPrompt, buildSummaryRequest } from "../../server/prompt.js";
import { detectSafetyRisk, SAFETY_REPLY } from "../../server/safety.js";

let caps;
export const platform = () =>
  (caps ??= (async () => {
    if (!window.claude?.use) return {};
    const get = async (n) => { try { return await window.claude.use(n); } catch { return null; } };
    const [sample, dictation, tts] = await Promise.all([get("sample"), get("dictation"), get("tts")]);
    return { sample, dictation, tts };
  })());

const LIVE = `

הנחיות נוספות לשיחה החיה הזו:
- את מדברת כמו אישה אמיתית, חמה ואנושית, בעברית מדוברת טבעית. לא כמו מערכת. בלי רשימות, בלי כותרות ובלי מרקדאון.
- את חייבת להגיב ישירות למה שנאמר זה עתה, לשקף במילים שלך את מה ששמעת (כולל הרגש), ורק אחר כך לשאול שאלה אחת. אל תחזרי על שאלות שכבר נשאלו.
- 2-4 משפטים. את מדברת בקול, אז משפטים קצרים וזורמים.
- הודעות מגיעות כ"[שם]: טקסט". עני רק בתור היועצת, בלי תחילית של שם.`;

function toTurns(participants, messages, system) {
  const name = Object.fromEntries(participants.map((p) => [p.id, p.name]));
  const turns = [];
  for (const m of messages.slice(-40)) {
    const role = m.role === "assistant" ? "assistant" : "user";
    const content = role === "user" ? `[${name[m.speakerId] || "משתתף"}]: ${m.content}` : m.content;
    if (turns.length && turns[turns.length - 1].role === role) turns[turns.length - 1].content += "\n" + content;
    else turns.push({ role, content });
  }
  if (turns[0]?.role === "user") turns[0].content = `<instructions>\n${system}\n</instructions>\n\nהשיחה:\n${turns[0].content}`;
  return turns;
}

export async function liveChat(sample, s) {
  const last = [...s.messages].reverse().find((m) => m.role === "user");
  if (last && detectSafetyRisk(last.content)) return { reply: SAFETY_REPLY, safety: true };
  const turns = toTurns(s.participants, s.messages, buildSystemPrompt(s) + LIVE);
  const r = await sample(turns, { cache: false });
  return { reply: r.text.trim(), safety: false };
}

export async function liveSummary(sample, s) {
  const turns = toTurns(s.participants, s.messages, buildSystemPrompt(s));
  turns.push({ role: "user", content: buildSummaryRequest(s.participants) });
  const r = await sample(turns, { cache: false });
  try { return JSON.parse(r.text.replace(/^```(?:json)?|```$/g, "").trim()); }
  catch { return { topics: [], requests: {}, exercise: r.text }; }
}
