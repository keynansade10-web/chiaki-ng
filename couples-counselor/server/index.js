import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAnthropicProvider, createMockProvider } from "./llm.js";
import { buildSystemPrompt, buildSummaryRequest } from "./prompt.js";
import { detectSafetyRisk, SAFETY_REPLY } from "./safety.js";

const app = express();
app.use(express.json({ limit: "256kb" }));

const llm = process.env.ANTHROPIC_API_KEY
  ? createAnthropicProvider({ apiKey: process.env.ANTHROPIC_API_KEY, model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5" })
  : createMockProvider();

const clip = (s, n = 2000) => String(s ?? "").slice(0, n);

function toModelMessages(participants, messages) {
  const byId = Object.fromEntries(participants.map((p) => [p.id, p.name]));
  return messages.slice(-40).map((m) =>
    m.role === "assistant"
      ? { role: "assistant", content: clip(m.content) }
      : { role: "user", content: `[${byId[m.speakerId] || "משתתף"}]: ${clip(m.content)}` }
  );
}

function validSession(b) {
  return b && Array.isArray(b.participants) && b.participants.length >= 1 && b.participants.length <= 6 && Array.isArray(b.messages);
}

const env = process.env;
const caps = () => ({
  provider: llm.name,
  tts: !!(env.ELEVENLABS_API_KEY && env.ELEVENLABS_VOICE_ID),
  avatar: !!(env.TAVUS_API_KEY && env.TAVUS_REPLICA_ID),
  n8n: !!env.N8N_WEBHOOK_URL,
});
app.get("/api/status", (_req, res) => res.json(caps()));

// קול ריאליסטי: ElevenLabs. המפתח נשאר בשרת; הלקוח מקבל רק אודיו.
app.post("/api/tts", async (req, res) => {
  if (!caps().tts) return res.status(501).json({ error: "tts_not_configured" });
  const text = clip(req.body?.text, 1500).trim();
  if (!text) return res.status(400).json({ error: "bad_request" });
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(env.ELEVENLABS_VOICE_ID)}`, {
      method: "POST",
      headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: env.ELEVENLABS_MODEL || "eleven_multilingual_v2" }),
    });
    if (!r.ok) throw new Error(`elevenlabs ${r.status}`);
    res.set("Content-Type", "audio/mpeg").send(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error("tts error:", e.message);
    res.status(502).json({ error: "tts_failed" });
  }
});

// אווטאר וידאו: Tavus (שיחת וידאו בזמן אמת). ההקשר (כולל תשובות השאלון) נשלח לספק רק אם הלקוח אישר במפורש.
app.post("/api/avatar/session", async (req, res) => {
  if (!caps().avatar) return res.status(501).json({ error: "avatar_not_configured" });
  const b = req.body;
  if (!validSession(b) || b.consentShareWithAvatar !== true) return res.status(400).json({ error: "bad_request" });
  try {
    const r = await fetch("https://tavusapi.com/v2/conversations", {
      method: "POST",
      headers: { "x-api-key": env.TAVUS_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        replica_id: env.TAVUS_REPLICA_ID,
        ...(env.TAVUS_PERSONA_ID ? { persona_id: env.TAVUS_PERSONA_ID } : {}),
        conversation_name: "couples-counselor",
        custom_greeting: `שלום ${b.participants.map((p) => p.name).join(" ו")}, אני שמחה שהגעתם. לפני שנתחיל, איך אתם מרגישים להיות כאן היום?`,
        conversational_context: buildSystemPrompt(b),
        properties: { language: "hebrew" },
      }),
    });
    if (!r.ok) throw new Error(`tavus ${r.status}`);
    const d = await r.json();
    res.json({ url: d.conversation_url });
  } catch (e) {
    console.error("avatar error:", e.message);
    res.status(502).json({ error: "avatar_failed" });
  }
});

// n8n: שליחת הסיכום בלבד (בלי תשובות השאלון ובלי תמלול) ל-webhook, רק לפי לחיצה מפורשת.
app.post("/api/n8n/summary", async (req, res) => {
  if (!caps().n8n) return res.status(501).json({ error: "n8n_not_configured" });
  const { participants, summary } = req.body || {};
  if (!summary) return res.status(400).json({ error: "bad_request" });
  try {
    const r = await fetch(env.N8N_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participants: (participants || []).map((p) => p.name), summary }),
    });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch {
    res.status(502).json({ error: "n8n_failed" });
  }
});

app.post("/api/chat", async (req, res) => {
  const b = req.body;
  if (!validSession(b)) return res.status(400).json({ error: "bad_request" });
  const lastUser = [...b.messages].reverse().find((m) => m.role === "user");
  if (lastUser && detectSafetyRisk(lastUser.content)) {
    return res.json({ reply: SAFETY_REPLY, safety: true });
  }
  try {
    const reply = await llm.complete({
      system: buildSystemPrompt(b),
      messages: toModelMessages(b.participants, b.messages),
      maxTokens: 400,
    });
    res.json({ reply, safety: false });
  } catch (e) {
    console.error("chat error:", e.message);
    res.status(502).json({ error: "llm_failed" });
  }
});

app.post("/api/summary", async (req, res) => {
  const b = req.body;
  if (!validSession(b)) return res.status(400).json({ error: "bad_request" });
  try {
    const msgs = toModelMessages(b.participants, b.messages);
    msgs.push({ role: "user", content: buildSummaryRequest(b.participants) });
    const raw = await llm.complete({ system: buildSystemPrompt(b), messages: msgs, maxTokens: 900 });
    let data;
    try {
      data = JSON.parse(raw.replace(/^```(?:json)?|```$/g, "").trim());
    } catch {
      data = { topics: [], requests: {}, exercise: raw };
    }
    res.json(data);
  } catch (e) {
    console.error("summary error:", e.message);
    res.status(502).json({ error: "llm_failed" });
  }
});


if (process.env.NODE_ENV === "production") {
  const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "../dist");
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

const port = process.env.PORT || 8787;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(port, () => console.log(`server on :${port} (llm: ${llm.name})`));
}
export default app;
