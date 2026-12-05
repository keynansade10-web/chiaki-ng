import { useEffect, useRef, useState } from "react";
import { initialState } from "./lib/model.js";
import { loadState, saveState, wipeAll } from "./lib/storage.js";
import { Home, Register, Questionnaire, Handoff, Room, Summary } from "./screens.jsx";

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
    if (ready && state.consent) saveState(state);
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
  return (
    <div className="app">
      {screen === "home" && <Home {...props} resumable={resumable} onResume={() => { setState(resumable); setResumable(null); }} />}
      {screen === "register" && <Register {...props} />}
      {screen === "q0" && <Questionnaire {...props} index={0} />}
      {screen === "handoff" && <Handoff {...props} />}
      {screen === "q1" && <Questionnaire {...props} index={1} />}
      {screen === "room" && <Room {...props} />}
      {screen === "summary" && <Summary {...props} />}
    </div>
  );
}
