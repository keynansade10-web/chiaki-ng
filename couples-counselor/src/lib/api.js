const post = async (url, body) => {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("request_failed");
  return r.json();
};
const payload = (s) => ({
  participants: s.participants,
  relationship_type: s.relationship_type,
  couple: s.couple,
  answers: s.answers,
  messages: s.messages.map(({ role, speakerId, content }) => ({ role, speakerId, content })),
});
const DEMO = import.meta.env.VITE_DEMO === "1";
export const chat = DEMO ? (s) => import("./demo.js").then((m) => m.demoChat(payload(s))) : (s) => post("/api/chat", payload(s));
export const summarize = DEMO ? (s) => import("./demo.js").then((m) => m.demoSummary(payload(s))) : (s) => post("/api/summary", payload(s));
export const status = DEMO ? () => import("./demo.js").then((m) => m.demoStatus()) : () => fetch("/api/status").then((r) => r.json());
export const avatarPayload = payload;
export const sendSummaryToN8n = (s) => post("/api/n8n/summary", { participants: s.participants, summary: s.summary });
