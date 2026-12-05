import { useEffect, useRef, useState } from "react";
import { GENDER_FORMS, RELATIONSHIP_TYPES, questionnaire } from "./lib/model.js";
import { chat, summarize, status, avatarPayload, sendSummaryToN8n } from "./lib/api.js";
import { voiceProvider, useServerVoice } from "./lib/voice.js";
import { startTavusSession } from "./lib/avatar.js";

const STEPS = ["היכרות", "שאלונים", "פגישה", "סיכום"];
const STEP_OF = { register: 0, q0: 1, handoff: 1, q1: 1, room: 2, summary: 3 };

function Orb({ mode = "idle", size = "md" }) {
  return (
    <div className={`orb-wrap ${size} ${mode}`} aria-hidden="true">
      <span className="ring r1" /><span className="ring r2" /><span className="ring r3" />
      <span className="orb"><span className="shine" /></span>
    </div>
  );
}

const Disclaimer = () => (
  <p className="disclaimer">
    <span className="ic">ⓘ</span>
    <span>זו יועצת מבוססת בינה מלאכותית, <b>לא מטפלת אנושית מוסמכת</b>. היא לא מאבחנת ולא נותנת ייעוץ רפואי או משפטי.</span>
  </p>
);

function Shell({ screen, children, wide }) {
  const step = STEP_OF[screen];
  return (
    <div className="shell">
      <header className="top">
        <div className="brand"><Orb size="xs" /> <span>יועצת זוגית</span></div>
        {step !== undefined && (
          <ol className="stepper" aria-label="התקדמות">
            {STEPS.map((s, i) => (
              <li key={s} className={i < step ? "done" : i === step ? "now" : ""}><i>{i < step ? "✓" : i + 1}</i><span>{s}</span></li>
            ))}
          </ol>
        )}
      </header>
      <main className={`page ${wide ? "wide" : ""}`} key={screen}>{children}</main>
    </div>
  );
}

export function Home({ go, resumable, onResume, deleteAll }) {
  return (
    <div className="home">
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <section className="hero">
        <Orb size="xl" />
        <p className="eyebrow">ייעוץ זוגי בעזרת AI · בעברית</p>
        <h1>מקום בטוח <em>לדבר</em>,<br />להקשיב ולהבין</h1>
        <p className="lead">שאלון קצר לכל אחד בנפרד, ואז פגישה משותפת עם יועצת רגועה וקשובה. בטקסט, בהקלטה ובשיחת קול.</p>
        <div className="cta">
          <button className="btn primary lg" onClick={() => go("register")}>בואו נתחיל</button>
          {resumable && <button className="btn ghost lg" onClick={onResume}>המשך פגישה שמורה</button>}
        </div>
        {resumable && <button className="link danger" onClick={deleteAll}>מחיקת כל המידע השמור</button>}
      </section>
      <section className="features">
        {[
          ["01", "כל אחד בנפרד", "התשובות שלכם לא נחשפות לצד השני. הן מגיעות אליו רק דרך היועצת, בעדינות."],
          ["02", "שיחה בקול", "מדברים, והיועצת עונה בקול. עובד בדפדפן, גם בנייד."],
          ["03", "תרגיל קטן לבית", "בסוף הפגישה: סיכום קצר ותרגיל אחד פשוט שאפשר לעשות כבר הערב."],
        ].map(([n, t, d]) => (
          <article key={n} className="feat"><b>{n}</b><h3>{t}</h3><p>{d}</p></article>
        ))}
      </section>
      <footer className="home-foot">
        <Disclaimer />
        <p className="sos">בסכנה או באלימות: <b>ער"ן 1201</b> · <b>משרד הרווחה 118</b> · <b>משטרה 100</b></p>
      </footer>
    </div>
  );
}

export function Register({ state, update, go }) {
  const { participants, couple, consent } = state;
  const setP = (i, patch) => update({ participants: participants.map((p, j) => (j === i ? { ...p, ...patch } : p)) });
  return (
    <>
      <h2 className="title">נעים להכיר</h2>
      <p className="sub">סוג קשר: {RELATIONSHIP_TYPES[state.relationship_type]}. הפרטים משמשים את היועצת כדי לפנות אליכם נכון.</p>
      <div className="grid2">
        {participants.map((p, i) => (
          <section key={p.id} className="card person">
            <div className="badge-initial">{p.name.trim()[0] || i + 1}</div>
            <label className="field"><span>שם</span>
              <input value={p.name} onChange={(e) => setP(i, { name: e.target.value })} autoComplete="off" />
            </label>
            <div className="field"><span>צורת פנייה בעברית</span>
              <div className="seg" role="radiogroup">
                {Object.entries(GENDER_FORMS).map(([k, v]) => (
                  <button key={k} type="button" role="radio" aria-checked={p.gender === k} className={p.gender === k ? "on" : ""} onClick={() => setP(i, { gender: k })}>
                    {{ male: "זכר", female: "נקבה", other: "אחר" }[k]}
                  </button>
                ))}
              </div>
            </div>
          </section>
        ))}
      </div>
      <section className="card stack">
        <div className="grid2">
          <label className="field"><span>כמה זמן ביחד?</span>
            <input value={couple.years} placeholder="למשל: 6 שנים" onChange={(e) => update({ couple: { ...couple, years: e.target.value } })} />
          </label>
          <div className="field"><span>ילדים</span>
            <div className="seg">
              <button type="button" className={couple.kids ? "on" : ""} onClick={() => update({ couple: { ...couple, kids: true } })}>יש</button>
              <button type="button" className={!couple.kids ? "on" : ""} onClick={() => update({ couple: { ...couple, kids: false } })}>אין</button>
            </div>
          </div>
        </div>
        <label className="field"><span>מה הביא אתכם?</span>
          <textarea rows={3} value={couple.reason} onChange={(e) => update({ couple: { ...couple, reason: e.target.value } })} />
        </label>
      </section>
      <label className="consent">
        <input type="checkbox" checked={consent} onChange={(e) => update({ consent: e.target.checked })} />
        <span>אני מסכימ/ה לשמירת השיחה במכשיר הזה בלבד, מוצפנת, כדי שאפשר יהיה להמשיך אותה. אפשר למחוק הכול בכל רגע. <small>בלי סימון לא נשמר דבר. תוכן השיחה נשלח לספק מודל השפה לצורך התשובות.</small></span>
      </label>
      <div className="actions">
        <button className="btn ghost" onClick={() => go("home")}>חזרה</button>
        <button className="btn primary" disabled={!participants.every((p) => p.name.trim())} onClick={() => go("q0")}>המשך לשאלון</button>
      </div>
    </>
  );
}

export function Questionnaire({ state, update, index }) {
  const p = state.participants[index];
  const qs = questionnaire(p.gender);
  const [vals, setVals] = useState({});
  const [i, setI] = useState(0);
  const q = qs[i];
  const last = i === qs.length - 1;
  const next = () => {
    if (!last) return setI(i + 1);
    update((s) => ({ answers: { ...s.answers, [p.id]: vals }, screen: index === 0 ? "handoff" : "room" }));
  };
  return (
    <>
      <p className="eyebrow dark">שאלון אישי · {p.name}</p>
      <div className="dots" aria-label={`שאלה ${i + 1} מתוך ${qs.length}`}>
        {qs.map((_, k) => <i key={k} className={k < i ? "done" : k === i ? "now" : ""} />)}
      </div>
      <section className="card qcard" key={q.id}>
        <h2 className="qtext">{q.text}</h2>
        <textarea rows={6} autoFocus value={vals[q.id] || ""} placeholder="כתבו בחופשיות…"
          onChange={(e) => setVals({ ...vals, [q.id]: e.target.value })} />
        <p className="note">🔒 התשובה לא תוצג לבן/בת הזוג. היא משמשת רק את היועצת.</p>
      </section>
      <div className="actions">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>הקודמת</button>
        <button className="btn primary" disabled={!(vals[q.id] || "").trim()} onClick={next}>{last ? (index === 0 ? "סיימתי" : "לחדר הפגישה") : "הבאה"}</button>
      </div>
    </>
  );
}

export function Handoff({ state, go }) {
  return (
    <section className="card handoff">
      <Orb size="md" />
      <h2 className="title">תודה, {state.participants[0].name}</h2>
      <p className="sub">התשובות נשמרו ולא יוצגו שוב. עכשיו מעבירים את המכשיר ל<b>{state.participants[1].name}</b>.</p>
      <button className="btn primary lg" onClick={() => go("q1")}>אני {state.participants[1].name}, מוכן/ה</button>
    </section>
  );
}

const LABEL = { idle: "כאן איתכם", listening: "מקשיבה…", thinking: "חושבת…", speaking: "מדברת…" };

export function Room({ state, update, go }) {
  const { participants, messages, safetyStop } = state;
  const [speakerId, setSpeakerId] = useState(participants[0].id);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [error, setError] = useState("");
  const [provider, setProvider] = useState("");
  const [caps, setCaps] = useState({});
  const [videoUrl, setVideoUrl] = useState("");
  const endRef = useRef(null);
  const stopRef = useRef(null);
  const stateRef = useRef(state);
  const speakerRef = useRef(speakerId);
  const voiceRef = useRef(false);
  const heardRef = useRef("");
  stateRef.current = state;
  speakerRef.current = speakerId;
  voiceRef.current = voiceMode;
  const nameOf = (id) => participants.find((p) => p.id === id)?.name;

  useEffect(() => { status().then((s) => { setProvider(s.provider); setCaps(s); if (!s.voice) useServerVoice(s.tts); }).catch(() => {}); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => () => { voiceRef.current = false; stopRef.current?.(); voiceProvider.stopSpeaking(); }, []);

  const speak = (t, then) => {
    setSpeaking(true);
    voiceProvider.speak(t, { onEnd: () => { setSpeaking(false); then?.(); } });
  };

  const listenOnce = () => {
    if (!voiceRef.current || stateRef.current.safetyStop) return;
    heardRef.current = "";
    setListening(true);
    stopRef.current = voiceProvider.listen({
      onResult: (t) => { heardRef.current = t; setText(t); },
      onEnd: () => {
        setListening(false);
        const heard = heardRef.current.trim();
        if (!voiceRef.current) return;
        if (heard) send(heard);
        else setTimeout(listenOnce, 400);
      },
      onError: (e) => {
        setListening(false);
        if (e === "needs-tap") { voiceRef.current = false; setVoiceMode(false); setError("לחצו על ״שיחה קולית״ כדי להמשיך לדבר."); return; }
        if (e === "not-allowed" || e === "service-not-allowed") { setVoiceMode(false); setError("אין הרשאה למיקרופון. אפשר לאשר בהגדרות הדפדפן."); }
      },
    });
  };

  const send = async (content) => {
    const s = stateRef.current;
    if (!content.trim() || s.safetyStop) return;
    setError("");
    const msgs = [...s.messages, { role: "user", speakerId: speakerRef.current, content: content.trim() }];
    update({ messages: msgs });
    setText("");
    setBusy(true);
    let r;
    try {
      r = await chat({ ...s, messages: msgs });
    } catch {
      setBusy(false);
      setError("משהו השתבש בחיבור ליועצת. נסו שוב.");
      if (voiceRef.current) setTimeout(listenOnce, 800);
      return;
    }
    update((st) => ({ messages: [...st.messages, { role: "assistant", content: r.reply, safety: r.safety }], safetyStop: st.safetyStop || r.safety }));
    setBusy(false);
    if (voiceRef.current || r.safety) speak(r.reply, () => voiceRef.current && listenOnce());
  };

  const toggleVoice = () => {
    if (voiceMode) {
      voiceRef.current = false; setVoiceMode(false); stopRef.current?.(); voiceProvider.stopSpeaking(); setSpeaking(false); setListening(false);
    } else {
      voiceRef.current = true; setVoiceMode(true); voiceProvider.stopSpeaking(); listenOnce();
    }
  };

  const dictate = () => {
    if (listening) return stopRef.current?.();
    voiceProvider.stopSpeaking(); setListening(true);
    stopRef.current = voiceProvider.listen({
      onResult: setText,
      onEnd: () => setListening(false),
      onError: (e) => { setListening(false); setError(e === "not-allowed" ? "אין הרשאה למיקרופון." : "לא הצלחתי להקליט. נסו שוב."); },
    });
  };

  const startVideo = async () => {
    if (!confirm("לשיחת הווידאו נשלחים לספק האווטאר (Tavus) פרטי הזוג ותשובות השאלון. להמשיך?")) return;
    setError("");
    try { setVideoUrl(await startTavusSession(avatarPayload(state))); } catch { setError("לא הצלחתי לפתוח שיחת וידאו."); }
  };

  const finish = () => { voiceRef.current = false; stopRef.current?.(); voiceProvider.stopSpeaking(); go("summary"); };
  const mode = listening ? "listening" : busy ? "thinking" : speaking ? "speaking" : "idle";
  const canVoice = voiceProvider.supportsListen;

  return (
    <div className="room">
      <aside className="stage">
        <div className="stage-top">
          <span className="live"><i /> {provider === "mock" ? "גרסת הדגמה · לא AI אמיתי" : "חי"}</span>
          <div className="grow" />
          {caps.avatar && <button className="chip" onClick={startVideo}>📹 וידאו</button>}
          <button className="chip" onClick={finish} disabled={messages.length < 2}>סיום וסיכום</button>
        </div>
        {videoUrl ? (
          <div className="video">
            <iframe src={videoUrl} title="שיחת וידאו עם היועצת" allow="camera; microphone; autoplay; display-capture" />
            <button className="chip" onClick={() => setVideoUrl("")}>סגירת וידאו</button>
          </div>
        ) : (
          <div className="stage-body"><Orb mode={mode} size="lg" /><p className="stage-label">{LABEL[mode]}</p></div>
        )}
        <div className="speakers" role="radiogroup" aria-label="מי מדבר">
          <span>מי מדבר?</span>
          {participants.map((p) => (
            <button key={p.id} role="radio" aria-checked={speakerId === p.id} className={speakerId === p.id ? "on" : ""} onClick={() => setSpeakerId(p.id)}>{p.name}</button>
          ))}
        </div>
        {voiceProvider.name === "platform" && voiceProvider.supportsSpeak && (
          <label className="voice-pick">קול:
            <select defaultValue="" onChange={(e) => { voiceProvider.voice = e.target.value || undefined; }}>
              <option value="">ברירת מחדל</option><option value="airy">אוורירי</option><option value="buttery">חמאתי</option><option value="glassy">צלול</option><option value="rounded">עגול</option>
            </select>
          </label>
        )}
        {canVoice && (
          <button className={`voice-btn ${voiceMode ? "on" : ""}`} onClick={toggleVoice} disabled={safetyStop}>
            <span className="mic-ic">🎙</span>{voiceMode ? "סיום שיחה קולית" : "שיחה קולית"}
          </button>
        )}
      </aside>

      <section className="convo">
        <div className="chat">
          {messages.length === 0 && (
            <div className="empty"><h3>הפגישה מתחילה</h3><p>בחרו מי מדבר, ואז כתבו, הקליטו או התחילו שיחה קולית. אפשר להתחיל מכל דבר שיושב לכם על הלב.</p></div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role} ${m.safety ? "safety" : ""}`}>
              {m.role === "user" && <b className="who">{nameOf(m.speakerId)}</b>}
              <p>{m.content}</p>
              {m.role === "assistant" && voiceProvider.supportsSpeak && (
                <button className="replay" onClick={() => speak(m.content)} aria-label="השמעה">🔊 השמעה</button>
              )}
            </div>
          ))}
          {busy && <div className="msg assistant typing"><i /><i /><i /></div>}
          <div ref={endRef} />
        </div>

        {safetyStop && (
          <div className="alert sos-box">
            <b>הייעוץ הזוגי נעצר.</b> ער"ן <b>1201</b> · אלימות במשפחה <b>118</b> · סכנה מיידית: משטרה <b>100</b>
            <button className="chip dark" onClick={finish}>מעבר לסיכום</button>
          </div>
        )}
        {error && <div className="alert">{error}</div>}

        <div className="composer">
          <textarea rows={1} value={text} disabled={safetyStop} placeholder={`${nameOf(speakerId)} מדבר/ת…`}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!busy) send(text); } }} />
          {canVoice && <button className={`round ${listening && !voiceMode ? "rec" : ""}`} disabled={safetyStop || voiceMode} onClick={dictate} aria-label="הקלטה">🎤</button>}
          <button className="round send" disabled={busy || safetyStop || !text.trim()} onClick={() => send(text)} aria-label="שליחה">➤</button>
        </div>
      </section>
    </div>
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
    <>
      <h2 className="title">סיכום הפגישה</h2>
      {err && <div className="alert">לא הצלחתי להפיק סיכום. נסו שוב מאוחר יותר.</div>}
      {!data && !err && <div className="card loading"><Orb mode="thinking" size="md" /><p>מכינה את הסיכום…</p></div>}
      {data && (
        <>
          <section className="card"><h3 className="sec">מה עלה</h3>
            <ul className="tags">{(data.topics || []).map((t, i) => <li key={i}>{t}</li>)}</ul>
          </section>
          <div className="grid2">
            {state.participants.map((p) => (
              <section key={p.id} className="card"><h3 className="sec">{p.name} ביקש/ה</h3>
                <ul className="bul">{((data.requests || {})[p.name] || []).map((r, i) => <li key={i}>{r}</li>)}</ul>
              </section>
            ))}
          </div>
          <section className="card exercise"><h3 className="sec">תרגיל לבית</h3><p>{data.exercise}</p></section>
        </>
      )}
      <Disclaimer />
      {data && n8n && (
        <button className="btn ghost" onClick={() => sendSummaryToN8n({ ...state, summary: data }).then(() => setSent("נשלח")).catch(() => setSent("השליחה נכשלה"))}>
          שליחת הסיכום ל-n8n (בלי תשובות השאלון)
        </button>
      )}
      {sent && <p className="note">{sent}</p>}
      <div className="actions">
        <button className="btn ghost" onClick={() => go("room")}>חזרה לפגישה</button>
        <button className="btn danger" onClick={deleteAll}>מחיקת כל המידע וסיום</button>
      </div>
    </>
  );
}

export { Shell };

// מצב "וידאו בלבד" (VITE_VIDEO_ONLY=1): אין צ'אט. מדברים עם האווטאר בשיחת וידאו בלבד.
export function VideoRoom({ state, go, deleteAll }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ended, setEnded] = useState(false);
  const [avatarOk, setAvatarOk] = useState(true);
  useEffect(() => { status().then((s) => setAvatarOk(!!s.avatar)).catch(() => {}); }, []);
  const start = async () => {
    setBusy(true); setError("");
    try { setUrl(await startTavusSession(avatarPayload(state))); }
    catch { setError("לא הצלחתי לפתוח את שיחת הווידאו. נסו שוב בעוד רגע."); }
    setBusy(false);
  };
  if (ended) return (
    <div className="shell"><main className="page"><section className="card handoff">
      <Orb size="md" /><h2 className="title">תודה שהייתם כאן</h2>
      <p className="sub">אם הרגשתם שצריך עוד, כדאי לפנות גם למטפל/ת זוגי/ת אנושי/ת.</p>
      <Disclaimer />
      <button className="btn danger" onClick={deleteAll}>מחיקת כל המידע וסיום</button>
    </section></main></div>
  );
  if (url) return (
    <div className="vfull">
      <iframe src={url} title="שיחת וידאו עם היועצת" allow="camera; microphone; autoplay; display-capture; fullscreen" />
      <button className="chip dark vend" onClick={() => { setUrl(""); setEnded(true); }}>סיום השיחה</button>
    </div>
  );
  return (
    <div className="shell"><main className="page">
      <section className="card handoff">
        <Orb size="lg" />
        <h2 className="title">מוכנים לפגישה</h2>
        <p className="sub">{state.participants.map((p) => p.name).join(" ו")}, מתיישבים יחד מול המסך. תתבקשו לאשר מצלמה ומיקרופון, והיועצת תפתח את השיחה.</p>
        <p className="note">לשיחה נשלחים לספק האווטאר (Tavus) פרטי הזוג ותשובות השאלון. אל תתחילו אם זה לא מתאים לכם.</p>
        {!avatarOk && <div className="alert">שיחת הווידאו לא מוגדרת בשרת (חסרים מפתחות Tavus).</div>}
        {error && <div className="alert">{error}</div>}
        <button className="btn primary lg" disabled={busy || !avatarOk} onClick={start}>{busy ? "מתחברים…" : "התחילו שיחת וידאו"}</button>
      </section>
      <Disclaimer />
      <p className="sos">בסכנה או באלימות: <b>ער"ן 1201</b> · <b>משרד הרווחה 118</b> · <b>משטרה 100</b></p>
    </main></div>
  );
}
