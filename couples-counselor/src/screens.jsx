import { useEffect, useRef, useState } from "react";
import { GENDER_FORMS, RELATIONSHIP_TYPES, questionnaire } from "./lib/model.js";
import { chat, summarize, status, avatarPayload, sendSummaryToN8n } from "./lib/api.js";
import { voiceProvider, useServerVoice } from "./lib/voice.js";
import { startTavusSession } from "./lib/avatar.js";

const Disclaimer = () => (
  <p className="disclaimer">
    זו יועצת מבוססת בינה מלאכותית (AI), <b>לא מטפלת אנושית מוסמכת</b>. היא לא מאבחנת ולא נותנת ייעוץ רפואי או משפטי.
  </p>
);

export function Home({ go, resumable, onResume, deleteAll }) {
  return (
    <main className="card">
      <h1>יועצת זוגית AI</h1>
      <p>מקום רגוע לדבר, להקשיב ולהבין אחד את השנייה ואחד את השני. כל אחד ממלא שאלון קצר בנפרד, ואז מקיימים פגישה משותפת עם היועצת.</p>
      <Disclaimer />
      <button className="primary" onClick={() => go("register")}>בואו נתחיל</button>
      {resumable && (
        <div className="row">
          <button onClick={onResume}>המשך פגישה שמורה</button>
          <button className="danger" onClick={deleteAll}>מחיקת כל המידע</button>
        </div>
      )}
      <p className="note">אם יש אלימות, פחד או סכנה: ער"ן 1201 · משרד הרווחה 118 · משטרה 100</p>
    </main>
  );
}

export function Register({ state, update, go }) {
  const { participants, couple, consent } = state;
  const setP = (i, patch) => update({ participants: participants.map((p, j) => (j === i ? { ...p, ...patch } : p)) });
  const ok = participants.every((p) => p.name.trim()) && consent;
  return (
    <main className="card">
      <h2>הרשמת זוג</h2>
      <p className="note">סוג קשר: {RELATIONSHIP_TYPES[state.relationship_type]}</p>
      {participants.map((p, i) => (
        <fieldset key={p.id}>
          <legend>בן/בת זוג {i + 1}</legend>
          <label>שם
            <input value={p.name} onChange={(e) => setP(i, { name: e.target.value })} autoComplete="off" />
          </label>
          <label>צורת פנייה בעברית
            <select value={p.gender} onChange={(e) => setP(i, { gender: e.target.value })}>
              {Object.entries(GENDER_FORMS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </fieldset>
      ))}
      <label>כמה זמן ביחד?
        <input value={couple.years} placeholder="למשל: 6 שנים" onChange={(e) => update({ couple: { ...couple, years: e.target.value } })} />
      </label>
      <label className="check">
        <input type="checkbox" checked={couple.kids} onChange={(e) => update({ couple: { ...couple, kids: e.target.checked } })} /> יש לנו ילדים
      </label>
      <label>מה הביא אתכם?
        <textarea rows={3} value={couple.reason} onChange={(e) => update({ couple: { ...couple, reason: e.target.value } })} />
      </label>
      <label className="check consent">
        <input type="checkbox" checked={consent} onChange={(e) => update({ consent: e.target.checked })} />
        אני מסכימ/ה לשמירת השיחה במכשיר זה בלבד, מוצפנת, כדי שאפשר יהיה להמשיך אותה. אפשר למחוק הכול בכל רגע. (בלי סימון, שום דבר לא נשמר.)
      </label>
      <p className="note">שימו לב: תוכן השיחה נשלח לספק מודל השפה לצורך יצירת התשובות.</p>
      <button className="primary" disabled={!participants.every((p) => p.name.trim())} onClick={() => go("q0")}>
        המשך לשאלון
      </button>
      {!consent && <p className="note">אפשר להמשיך גם בלי הסכמה לשמירה.</p>}
    </main>
  );
}

export function Questionnaire({ state, update, go, index }) {
  const p = state.participants[index];
  const qs = questionnaire(p.gender);
  const [vals, setVals] = useState({});
  const done = qs.every((q) => (vals[q.id] || "").trim());
  const submit = () => {
    update((s) => ({ answers: { ...s.answers, [p.id]: vals }, screen: index === 0 ? "handoff" : "room" }));
  };
  return (
    <main className="card">
      <h2>שאלון אישי: {p.name}</h2>
      <p className="note">התשובות שלך לא יוצגו לבן/בת הזוג. הן משמשות רק את היועצת.</p>
      {qs.map((q) => (
        <label key={q.id}>{q.text}
          <textarea rows={3} value={vals[q.id] || ""} onChange={(e) => setVals({ ...vals, [q.id]: e.target.value })} />
        </label>
      ))}
      <button className="primary" disabled={!done} onClick={submit}>
        {index === 0 ? "סיימתי" : "סיימתי, לחדר הפגישה"}
      </button>
    </main>
  );
}

export function Handoff({ state, go }) {
  return (
    <main className="card center">
      <h2>תודה, {state.participants[0].name}</h2>
      <p>התשובות נשמרו ולא יוצגו שוב. עכשיו מעבירים את המכשיר ל{state.participants[1].name}.</p>
      <button className="primary" onClick={() => go("q1")}>אני {state.participants[1].name}, מוכן/ה</button>
    </main>
  );
}

function Avatar({ mode }) {
  return (
    <div className={`avatar ${mode}`} aria-label="היועצת" role="img">
      <div className="orb" />
      <span>{{ idle: "", listening: "מקשיבה לך…", thinking: "חושבת…", speaking: "מדברת…" }[mode]}</span>
    </div>
  );
}

export function Room({ state, update, go }) {
  const { participants, messages, safetyStop } = state;
  const [speakerId, setSpeakerId] = useState(participants[0].id);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("");
  const [caps, setCaps] = useState({});
  const [videoUrl, setVideoUrl] = useState("");
  const stopRef = useRef(null);
  const endRef = useRef(null);
  const nameOf = (id) => participants.find((p) => p.id === id)?.name;

  useEffect(() => { status().then((s) => { setProvider(s.provider); setCaps(s); useServerVoice(s.tts); }).catch(() => {}); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => () => voiceProvider.stopSpeaking(), []);

  const speak = (t) => { setSpeaking(true); voiceProvider.speak(t, { onEnd: () => setSpeaking(false) }); };

  const send = async (content) => {
    if (!content.trim() || busy || safetyStop) return;
    setError("");
    const next = { ...state, messages: [...messages, { role: "user", speakerId, content: content.trim() }] };
    update({ messages: next.messages });
    setText("");
    setBusy(true);
    try {
      const r = await chat(next);
      update((s) => ({ messages: [...s.messages, { role: "assistant", content: r.reply, safety: r.safety }], safetyStop: s.safetyStop || r.safety }));
    } catch {
      setError("משהו השתבש בחיבור ליועצת. נסו שוב.");
    } finally {
      setBusy(false);
    }
  };

  const toggleMic = () => {
    if (listening) return stopRef.current?.();
    voiceProvider.stopSpeaking();
    setListening(true);
    stopRef.current = voiceProvider.listen({
      onResult: setText,
      onEnd: () => setListening(false),
      onError: (e) => { setListening(false); setError(e === "not-allowed" ? "אין הרשאה למיקרופון." : "לא הצלחתי להקליט. נסו שוב."); },
    });
  };

  const startVideo = async () => {
    if (!confirm("לשיחת הווידאו נשלחים לספק האווטאר (Tavus) פרטי הזוג ותשובות השאלון. להמשיך?")) return;
    setError("");
    try { setVideoUrl(await startTavusSession(avatarPayload(state))); }
    catch { setError("לא הצלחתי לפתוח שיחת וידאו."); }
  };

  const finish = async () => {
    voiceProvider.stopSpeaking();
    go("summary");
  };

  const mode = listening ? "listening" : busy ? "thinking" : speaking ? "speaking" : "idle";
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <main className="room">
      <header>
        <Avatar mode={mode} />
        <div className="grow" />
        {caps.avatar && <button onClick={startVideo}>📹 שיחת וידאו</button>}
        {provider === "mock" && <span className="badge">מצב הדגמה: אין מפתח API</span>}
        <button onClick={finish} disabled={messages.length < 2}>סיום וסיכום</button>
      </header>

      {videoUrl && (
        <div className="video">
          <iframe src={videoUrl} title="שיחת וידאו עם היועצת" allow="camera; microphone; autoplay; display-capture" />
          <button className="small" onClick={() => setVideoUrl("")}>סגירת וידאו</button>
        </div>
      )}
      <div className="chat">
        {messages.length === 0 && <p className="note center">בחרו מי מדבר, וכתבו או הקליטו הודעה. היועצת תענה.</p>}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role} ${m.safety ? "safety" : ""}`}>
            {m.role === "user" && <b className="who">{nameOf(m.speakerId)}</b>}
            <p>{m.content}</p>
            {m.role === "assistant" && voiceProvider.supportsSpeak && (
              <button className="small" onClick={() => speak(m.content)}>🔊 השמעה</button>
            )}
          </div>
        ))}
        {busy && <div className="msg assistant"><p>…</p></div>}
        <div ref={endRef} />
      </div>

      {safetyStop && (
        <div className="alert">
          הייעוץ הזוגי נעצר. ער"ן 1201 · אלימות במשפחה 118 · משטרה 100 (סכנה מיידית).
          <button onClick={finish}>מעבר לסיכום</button>
        </div>
      )}
      {error && <div className="alert">{error}</div>}

      <footer>
        <div className="speakers" role="radiogroup" aria-label="מי מדבר">
          {participants.map((p) => (
            <button key={p.id} role="radio" aria-checked={speakerId === p.id} className={speakerId === p.id ? "on" : ""} onClick={() => setSpeakerId(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
        <div className="composer">
          <textarea rows={2} value={text} disabled={safetyStop} placeholder={`${nameOf(speakerId)} מדבר/ת…`}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }} />
          {voiceProvider.supportsListen && (
            <button className={`mic ${listening ? "on" : ""}`} disabled={safetyStop} onClick={toggleMic} aria-label="הקלטה">🎤</button>
          )}
          <button className="primary" disabled={busy || safetyStop || !text.trim()} onClick={() => send(text)}>שליחה</button>
        </div>
      </footer>
    </main>
  );
}

export function Summary({ state, update, go, deleteAll }) {
  const [data, setData] = useState(state.summary);
  const [err, setErr] = useState(false);
  const [n8n, setN8n] = useState(false);
  const [sent, setSent] = useState("");
  useEffect(() => { status().then((s) => setN8n(!!s.n8n)).catch(() => {}); }, []);
  useEffect(() => {
    if (data) return;
    summarize(state).then((d) => { setData(d); update({ summary: d }); }).catch(() => setErr(true));
  }, []);
  return (
    <main className="card">
      <h2>סיכום פגישה</h2>
      {err && <p className="alert">לא הצלחתי להפיק סיכום. נסו שוב מאוחר יותר.</p>}
      {!data && !err && <p>מכינה סיכום…</p>}
      {data && (
        <>
          <h3>מה עלה</h3>
          <ul>{(data.topics || []).map((t, i) => <li key={i}>{t}</li>)}</ul>
          <h3>מה כל צד ביקש</h3>
          {state.participants.map((p) => (
            <div key={p.id}><b>{p.name}</b>
              <ul>{((data.requests || {})[p.name] || []).map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          ))}
          <h3>תרגיל לבית</h3>
          <p className="exercise">{data.exercise}</p>
        </>
      )}
      <Disclaimer />
      {data && n8n && (
        <button onClick={() => sendSummaryToN8n({ ...state, summary: data }).then(() => setSent("נשלח")).catch(() => setSent("השליחה נכשלה"))}>
          שליחת הסיכום ל-n8n (בלי תשובות השאלון)
        </button>
      )}
      {sent && <p className="note">{sent}</p>}
      <div className="row">
        <button onClick={() => go("room")}>חזרה לפגישה</button>
        <button className="danger" onClick={deleteAll}>מחיקת כל המידע וסיום</button>
      </div>
    </main>
  );
}
