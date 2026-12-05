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

app.get("/api/status", (_req, res) => res.json({ provider: llm.name }));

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
