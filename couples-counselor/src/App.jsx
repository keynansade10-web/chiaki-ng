import { useEffect, useRef, useState } from "react";
import { initialState } from "./lib/model.js";
import { loadState, saveState, wipeAll } from "./lib/storage.js";
import { Shell, Home, Register, Questionnaire, Handoff, Room, Summary, VideoRoom } from "./screens.jsx";

export default function App() {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const [resumable, setResumable] = useState(null);
  const loaded = useRef(false);

  useEffect(() => {
    loadState().then((s) => { if (s?.consent) setResumable(s); setReady(true); loaded.current = true; });
  }, []);

  // שמירה מוצפנת רק אם ניתנה הסכמה
  useEffect(() => {
    if (ready && state.consent) saveState(state).catch(() => {});
  }, [state, ready]);

  const update = (patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  const go = (screen) => update({ screen });
  const deleteAll = async () => {
    await wipeAll();
    setResumable(null);
    setState(initialState());
  };

  if (!ready) return null;
  const props = { state, update, go, deleteAll };
  const { screen } = state;
  const wrap = (el, wide) => <Shell screen={screen}>{el}</Shell>;
  return (
    <div className="app">
      {screen === "home" && <Home {...props} resumable={resumable} onResume={() => { setState(resumable); setResumable(null); }} />}
      {screen === "register" && wrap(<Register {...props} />)}
      {screen === "q0" && wrap(<Questionnaire {...props} index={0} />)}
      {screen === "handoff" && wrap(<Handoff {...props} />)}
      {screen === "q1" && wrap(<Questionnaire {...props} index={1} />)}
      {screen === "room" && import.meta.env.VITE_VIDEO_ONLY === "1" && <VideoRoom {...props} />}
      {screen === "room" && import.meta.env.VITE_VIDEO_ONLY !== "1" && <div className="room-shell"><div className="room-top"><span className="brand">יועצת זוגית</span><ol className="stepper mini">{["היכרות","שאלונים","פגישה","סיכום"].map((x,i)=><li key={x} className={i<2?"done":i===2?"now":""}><i>{i<2?"✓":i+1}</i><span>{x}</span></li>)}</ol></div><Room {...props} /></div>}
      {screen === "summary" && wrap(<Summary {...props} />)}
    </div>
  );
}
