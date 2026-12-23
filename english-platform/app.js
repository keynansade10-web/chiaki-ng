{
// ---------- course data ----------
const L = [], STG = [];
for (const line of LESSONS_TEXT.trim().split("\n")) {
  const k = line[0], v = line.slice(1).trim().split("|"), l = L.at(-1);
  if (k == "#") { STG.push(+v[0]); L.push({ id: L.length, stage: +v[0], city: v[1], title: v[2], rule: v[3], ex: [], words: [], tip: "", talk: [], he: [], tasks: [], home: "" }); }
  else if (k == "=") l.ex.push(v); else if (k == "+") l.words.push(v); else if (k == "!") l.tip = v[0]; else if (k == ">") l.talk.push(v[0]); else if (k == "~") l.home = v[0];
  else if (k == "c") l.tasks.push([k, v[0], v[1], v[2], [v[1], ...v[3].split(";")]]);
  else if (k == "l") l.tasks.push([k, "", v[0], v[1]]);
  else l.tasks.push([k, v[0], v[1].split(" / ").join("|"), v[2]]);
}
DIALOGUE_HE.split("\n").forEach(x => { const [i, ...t] = x.split("|"); L[i].he = t; });
const ORDER = ROUTE.split(",").map(x => { const i = parseInt(x); L[i].city = x.slice(x.indexOf(" ") + 1); return i; });
const CTX = Object.fromEntries(CONTEXT.split("\n").map(x => { const [w, ...r] = x.split("|"); return [w, r]; }));
// Every word is shown inside a sentence: its own, or the first one in the lesson that uses it.
const context = (l, w) => CTX[w] || l.ex.find(x => x[0].toLowerCase().includes(w)) || (j => j >= 0 && [l.talk[j], l.he[j]])(l.talk.findIndex(x => x.toLowerCase().includes(w))) || (t => t && [t[2].split("|")[0], t[0] == "l" ? "" : t[1]])(l.tasks.find(t => t[0] != "c" && t[2].toLowerCase().includes(w))) || null;
const STAGES = ["יסודות|לדבר על היום, אתמול ומחר", "שיחות יומיום|חברים, תוכניות, אוכל ודעות", "אנגלית בינונית|סיפורים, השוואות, תנאים ורגשות", "שיחה אמריקאית טבעית|הומור, סלנג ודיבור מהיר", "טכנולוגיה והייטק|קוד, שרתים, AI וסטארטאפים", "לחיות ולעבוד באמריקה|דירה, בנק, בריאות וצוות", "הדרך ל-C1|דיונים, ניואנסים ושטף"].map(x => x.split("|"));
const LEVEL = s => s < 2 ? "A2" : s < 4 ? "B1" : s < 6 ? "B2" : "C1";
const PLACEMENT = [["c", "He ___ coffee every day.", "drinks", "עם he מוסיפים s", ["drink", "drinks", "drinking"]], ["c", "I ___ him yesterday.", "met", "yesterday דורש עבר", ["meet", "met", "have met"]], ["c", "I'm broke =", "I have no money", "סלנג: בלי כסף", ["I have no money", "I am hurt", "I am tired"]], ["c", "Dan missed the bus, so he walked. Why did he walk?", "The bus left without him", "missed the bus = פספס את האוטובוס", ["He likes walking", "The bus left without him", "He was on the bus"]], ["c", "I ___ here since 2020.", "have lived", "since עם Present Perfect", ["live", "have lived", "am living"]], ["c", "If I had money, I ___ travel.", "would", "תנאי דמיוני", ["will", "would", "did"]], ["l", "", "Where are you going tonight?", "שאלה בהווה מתמשך"], ["t", "אני לא יודע איפה הוא גר", "I don't know where he lives", "בשאלה עקיפה אין does"]];

// ---------- saved state (same keys as earlier versions) ----------
let d = { done: {}, cards: {}, miss: [], log: [], days: [], lvl: "", fin: {}, xp: 0, today: {}, mute: 0, ts: 0 };
try { d = { ...d, ...JSON.parse(localStorage.rtae || "{}") }; } catch {}
const C = {}; let cloud = null, timer;
const use = n => Promise.resolve(window.claude?.use?.(n)).catch(() => null);
const put = () => { try { localStorage.rtae = JSON.stringify(d); } catch {} };
const save = () => { d.ts = Date.now(); put(); if (cloud) { clearTimeout(timer); timer = setTimeout(() => cloud.set({ json: JSON.stringify(d) }).catch(() => {}), 1500); } };
const day = (o = 0) => { const t = new Date; t.setDate(t.getDate() - o); return t.toLocaleDateString("en-CA"); };
const touch = k => { if (!d.days.includes(day())) d.days.push(day()); if (d.today.day != day()) d.today = { day: day() }; if (k) d.today[k] = 1; save(); };
const streak = () => { let n = 0, i = d.days.includes(day()) ? 0 : 1; while (d.days.includes(day(i++))) n++; return n; };
const isDone = i => d.done[i] >= 80, passed = s => d.fin[s] >= 80;
const isOpen = i => { const k = ORDER.indexOf(i), q = ORDER[k - 1]; return !k || d.done[i] != null || passed(STG[i]) || (STG[q] == STG[i] ? isDone(q) : passed(STG[q])); };
const nextStop = () => { for (let s = 1; s <= 7; s++) { if (passed(s)) continue; const i = ORDER.find(i => STG[i] == s && !isDone(i)); return i == null ? { s, final: 1 } : { s, i }; } return null; };
const due = () => Object.entries(d.cards).filter(([, c]) => c.due <= day());

// ---------- small helpers ----------
const M = document.getElementById("m"), $ = q => M.querySelector(q), $$ = q => M.querySelectorAll(q);
const esc = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";"), en = s => `<span class="e">${esc(s)}</span>`;
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const norm = s => s.toLowerCase().replace(/[’`]/g, "'").replace(/\bcan't\b/g, "cannot").replace(/\bwon't\b/g, "will not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/\b(it|he|she|that|what|where|there|who|how)'s\b/g, "$1 is").replace(/\bcan not\b/g, "cannot").replace(/\bgonna\b/g, "going to").replace(/\bwanna\b/g, "want to").replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();
const say = (t, r = .95) => { const lines = t.split("\n"); if (C.tts) C.tts.speak(lines.map((x, i) => ({ text: x, voice: i % 2 ? "rounded" : "airy" })), { rate: Math.max(.7, r), language: "en" }).catch(e => { if (["unavailable", "upstream_error", "rate_limited"].includes(e?.code)) browserSay(lines, r); }); else browserSay(lines, r); };
const stopB = document.getElementById("stop");
const browserSay = (lines, r) => { const s = window.speechSynthesis; if (!s) return; s.cancel(); const v = s.getVoices().filter(x => /^en[-_]US/.test(x.lang)), best = [...v.filter(x => /Natural|Google|Samantha|Aria|Guy|Alex/.test(x.name)), ...v]; stopB.hidden = false; lines.forEach((x, i) => { const u = new SpeechSynthesisUtterance(x); u.lang = "en-US"; u.rate = r; const w = best[i % 2 && best[1] ? 1 : 0]; if (w) u.voice = w; if (i % 2) u.pitch = .85; if (i == lines.length - 1) u.onend = u.onerror = () => { if (!s.pending) stopB.hidden = true; }; s.speak(u); }); };
stopB.onclick = () => { window.speechSynthesis?.cancel(); C.tts?.stop().catch(() => {}); stopB.hidden = true; };
const play = (t, label = "השמע", r = "") => `<button class="o s" data-say="${esc(t)}" data-r="${r}">${label}</button>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) say(b.dataset.say, +b.dataset.r || .95); });
let ac; const tone = (...f) => { if (d.mute) return; try { ac ??= new AudioContext; f.forEach((x, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1; o.frequency.value = x; o.type = "triangle"; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); }); } catch {} };
const party = () => { tone(523, 659, 784, 1047); for (let i = 0; i < 46; i++) { const x = document.createElement("i"); x.className = "cf"; x.style.cssText = `left:${Math.random() * 100}%;background:${["#ffc72c", "#e4483a", "#00694a", "#2a8fb0"][i % 4]};animation-delay:${Math.random() * .7}s`; document.body.append(x); setTimeout(() => x.remove(), 3300); } };
// Speech to text. ok(text) once at the end, no(message) on failure, live(text) while the learner is still talking.
const MIC_ERR = { "no-speech": "לא שמעתי כלום. נסה שוב, קרוב יותר למיקרופון.", "audio-capture": "לא נמצא מיקרופון. בדוק שהוא מחובר ושאף תוכנה אחרת לא תופסת אותו.", network: "זיהוי הדיבור צריך אינטרנט. בדוק את החיבור ונסה שוב.", aborted: "ההקלטה נעצרה. נסה שוב." };
let rec = null;
const listen = (ok, no, live = () => {}) => {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return no("הדפדפן הזה לא מזהה דיבור. פתח את האתר בכרום.");
  if (rec) { rec.stop(); return; } // a second press ends the recording
  window.speechSynthesis?.cancel(); C.tts?.stop().catch(() => {}); // so the microphone does not hear the site
  let text = "", bad = "";
  try {
    const x = rec = new R; x.lang = "en-US"; x.interimResults = true;
    x.onresult = e => { text = [...e.results].map(z => z[0].transcript).join(" ").trim(); live(text); };
    x.onerror = e => bad = e.error;
    x.onend = () => { rec = null; if (text) ok(text); else no(MIC_ERR[bad] || (bad ? "המיקרופון חסום. פתח את עמוד המיקרופון ותראה איך מאשרים." : MIC_ERR["no-speech"])); };
    x.start();
  } catch { rec = null; no("המיקרופון לא נפתח. נסה שוב."); }
};

// ---------- pages ----------
function home() {
  const n = nextStop(), s = n?.s || 7, l = n && L[n.i], inS = ORDER.filter(i => STG[i] == s), p = inS.filter(isDone).length / inS.length;
  const h = new Date().getHours(), hi = h < 5 ? "לילה טוב" : h < 12 ? "בוקר טוב" : h < 18 ? "היי" : "ערב טוב", t = d.today.day == day() ? d.today : {}, c = due().length;
  const link = !d.lvl ? "#test" : !n ? "#chat" : n.final ? "#final-" + s : "#lesson-" + n.i;
  const todo = [["lesson", link, n?.final ? "מבחן שלב " + s : l ? "שיעור: " + esc(l.title) : "שיחה חופשית", "כ-20 דקות"], ["cards", "#words", c ? `חזרה על ${c} מילים` : "המילים שלך מעודכנות", "5 דקות"], ["fix", "#mistakes", d.miss.length ? `לתקן ${d.miss.length} טעויות` : "אין טעויות פתוחות", "5 דקות"], ["chat", "#chat", "שיחה אחת באנגלית", "10 דקות"]];
  M.innerHTML = `<section class="hero">${SCENES(s, p)}<div><h1>${hi}, קינן</h1><p>${!d.lvl ? "הנסיעה מתחילה בבוסטון ונגמרת בהוואי. קודם נבדוק מאיפה אתה יוצא." : !n ? "עברת את כל המסלול. עכשיו רק מדברים." : n.final ? `סיימת את כל התחנות בשלב ${s}. נשאר המבחן.` : `התחנה הבאה: <b class="e">${esc(l.city)}</b><br>${esc(l.title)}`}</p><div class="row"><a class="btn" href="${link}">${!d.lvl ? "למבחן הרמה, 5 דקות" : !n ? "לשיחה" : n.final ? "למבחן השלב" : "יוצאים לדרך"}</a>${d.lvl ? "" : '<a class="btn o" href="#map">קודם אציץ במפה</a>'}</div></div></section>
<div class="w"><div class="two"><section><h2>היום שלך</h2><ul class="todo">${todo.map(([k, a, x, m]) => { const ok = t[k] || k == "cards" && !c && Object.keys(d.cards).length; return `<li class="${ok ? "d" : ""}"><a href="${a}"><i>${ok ? "✓" : ""}</i><span>${x}<small>${ok ? "נעשה היום" : m}</small></span></a></li>`; }).join("")}</ul><p>רוצה 90 דקות מלאות? הוסף שיעור שני ופרק של סדרה באנגלית.</p></section>
<section><h2>איפה אתה עומד</h2><div class="nums"><div><b>${d.lvl || "?"}</b>רמה משוערת</div><div><b>${streak()}</b>ימים ברצף</div><div><b>${d.xp}</b>נקודות</div><div><b>${ORDER.filter(isDone).length}/${L.length}</b>ערים</div><div><b>${Object.values(d.cards).filter(x => x.box > 1).length}</b>מילים שזכרת</div></div>${[["B1", [1, 2, 3]], ["B2", [4, 5, 6]], ["C1", [7]]].map(([a, g]) => { const f = ORDER.filter(i => g.includes(STG[i])), q = Math.round(f.filter(i => isDone(i) || passed(STG[i])).length / f.length * 100); return `<p>לקראת ${a}: ${q}%</p><div class="bar"><i style="width:${q}%"></i></div>`; }).join("")}<p><small>האחוזים מודדים את הקורס, לא תעודה רשמית.</small></p></section></div>
${d.log.length ? `<h2>ציונים אחרונים</h2>${d.log.slice(-6).reverse().map(x => `<div class="ex"><span>${esc(x)}</span></div>`).join("")}` : ""}</div>`;
}
function map() {
  const n = nextStop();
  M.innerHTML = STAGES.map(([t, sub], k) => { const s = k + 1, ids = ORDER.filter(i => STG[i] == s), fo = s == 1 || passed(s - 1);
    return `<section style="--c:${STAGE_COLOR[s]}"><div class="hero sm">${SCENES(s, ids.filter(isDone).length / ids.length)}<div><div class="plate"><h2>${s}. ${t}</h2><p>${sub}. רמה ${LEVEL(s)}</p></div></div></div><div class="w n"><ol class="road">${ids.map(i => { const l = L[i], o = isOpen(i), st = `<span class="st ${isDone(i) ? "done" : n?.i == i ? "now" : ""}">${isDone(i) ? en(l.city) : ORDER.indexOf(i) + 1}</span><span><b>${en(l.city)}</b>${esc(l.title)}${d.done[i] != null ? `, ציון ${d.done[i]}` : ""}</span>`; return `<li>${o ? `<a href="#lesson-${i}">${st}</a>` : `<span class="stop lock">${st}</span>`}</li>`; }).join("")}</ol><div class="row">${fo ? `<a class="btn yb" href="#final-${s}">מבחן שלב ${s}${d.fin[s] != null ? `, ציון ${d.fin[s]}` : ""}</a>` : `<button disabled>מבחן שלב ${s} נעול</button>`}<span>${passed(s) ? "עברת!" : fo ? "כבר יודע את החומר? עבור את המבחן וקפוץ קדימה." : "נפתח אחרי מבחן השלב הקודם."}</span></div></div></section>`; }).join("");
}
function lesson(i) {
  const l = L[i]; if (!l || !isOpen(i)) return void (location.hash = "map");
  let step = 0, si = 0; try { const [a, b] = (sessionStorage.step || "").split(":"); if (+a == i) step = +b || 0; } catch {} const lines = [...l.ex.map(x => x[0]), ...l.talk];
  const steps = [
    () => `<div class="sign"><h2 class="e">${esc(l.city)}</h2><p style="margin:8px auto">${esc(l.title)}</p></div><h2>הרעיון</h2><p>${esc(l.rule)}</p>${l.ex.map(x => `<div class="ex"><div><div class="e">${esc(x[0])}</div>${esc(x[1])}</div>${play(x[0])}</div>`).join("")}`,
    () => `<h1>המילים של השיעור</h1><p>כל מילה מגיעה עם משפט. הקשב, וחזור בקול.</p>${l.words.map(w => { const c = context(l, w[0]); return `<div class="word"><b class="e">${esc(w[0])}</b> <span>(${esc(w[1])})</span><br>${esc(w[2])}${c ? `<div class="e" style="margin-top:6px">${esc(c[0])}</div>${esc(c[1] || "")}` : ""}<div>${play(c ? w[0] + ".\n" + c[0] : w[0])}</div></div>`; }).join("")}`,
    () => `<h1>שומעים שיחה</h1><p>קודם רק הקשב. אחר כך חשוף את הטקסט, ולחץ על שורה כדי לשמוע אותה שוב.</p><div class="row">${play(l.talk.join("\n"), "השמע שיחה")}${play(l.talk.join("\n"), "לאט", .7)}${play(l.talk.join("\n"), "מהר", 1.25)}</div><div class="talk hid nohe" id="tk">${l.talk.map((x, j) => `<button class="${j % 2 ? "me" : ""}" data-say="${esc(x)}"><span class="en">${esc(x)}</span><small>${esc(l.he[j])}</small></button>`).join("")}</div><div class="row"><button class="o s" id="tx">הצג אנגלית</button><button class="o s" id="th">הצג עברית</button></div><h2>ככה אמריקאים מדברים</h2><div class="tip"><p>${esc(l.tip)}</p></div>`,
    () => `<h1>עכשיו אתה</h1><p>הקשב, אמור את המשפט, ובדוק אילו מילים נשמעו ברור.</p><div class="sign"><p class="e q" id="sp" style="text-align:center;margin:auto"></p></div><div class="row"><button class="o" id="hear">השמע</button><button class="yb" id="mic">הקלט אותי</button><button class="o" id="ns">משפט אחר</button></div><div class="fb" id="mo" role="status"></div>`
  ];
  const keep = v => { try { sessionStorage.step = v; } catch {} };
  const draw = () => {
    keep(i + ":" + step);
    M.innerHTML = `<div class="w n"><div class="steps" role="img" aria-label="צעד ${step + 1} מתוך 5">${[0, 1, 2, 3, 4].map(k => `<i class="${k <= step ? "on" : ""}"></i>`).join("")}</div>${steps[step]()}<div class="row">${step ? '<button class="o" id="pv">חזרה</button>' : ""}<button id="nx">${["למילים", "לשיחה", "לדיבור", "לתרגול"][step]}</button></div></div>`;
    scrollTo(0, 0);
    if (step) $("#pv").onclick = () => { step--; draw(); };
    $("#nx").onclick = () => { if (step == 1) { l.words.forEach(w => d.cards[w[0]] ??= { box: 0, due: day() }); save(); } if (step < 3) { step++; draw(); } else { keep(""); practice(l); } };
    if (step == 2) { $("#tx").onclick = e => e.target.textContent = $("#tk").classList.toggle("hid") ? "הצג אנגלית" : "הסתר אנגלית"; $("#th").onclick = e => e.target.textContent = $("#tk").classList.toggle("nohe") ? "הצג עברית" : "הסתר עברית"; }
    if (step == 3) { const o = $("#mo"), show = () => { $("#sp").textContent = lines[si % lines.length]; o.textContent = ""; }; show(); $("#ns").onclick = () => { si++; show(); }; $("#hear").onclick = () => say(lines[si % lines.length]);
      $("#mic").onclick = () => { const want = norm(lines[si % lines.length]).split(" "); o.textContent = "מקשיב לך..."; listen(h => { const g = norm(h).split(" "), ms = want.filter(w => !g.includes(w)); o.innerHTML = `<strong>${Math.round((1 - ms.length / want.length) * 100)}% מהמילים זוהו</strong><br>שמעתי: ${en(h)}<br>${ms.length ? "תרגל שוב: " + en(ms.join(", ")) : "כל המילים נשמעו ברור."}`; if (!ms.length) tone(660, 880); touch(); }, t => o.innerHTML = esc(t) + '<br><a href="#mic">בדיקת מיקרופון</a>', t => o.textContent = "שומע: " + t); }; }
  };
  draw();
}
function practice(l) {
  const vocab = shuffle(l.words).slice(0, 2).map(w => ["c", `איך אומרים: ${w[2]}?`, w[0], `${w[0]} = ${w[2]}`, l.words.map(x => x[0])]);
  run([...vocab, ...l.tasks], l.title, p => {
    const first = !isDone(l.id); d.done[l.id] = Math.max(d.done[l.id] || 0, p); if (p >= 80) touch("lesson"); else touch(); save();
    const n = nextStop();
    M.innerHTML = `<div class="w n" style="text-align:center;--c:${STAGE_COLOR[l.stage]}">${p >= 80 ? `<div class="stamp">${en(l.city)}<small>${p}</small></div><h1>${first ? "חותמת חדשה בדרכון" : "חיזקת את השיעור"}</h1>` : `<h1>ציון ${p}. כמעט שם</h1><p style="margin:auto">החותמת מחכה בציון 80. חזור על ההסבר ונסה שוב, הטעויות שלך נשמרו.</p>`}<div class="tip" style="text-align:start;margin:20px 0"><p><b>לקחת הביתה:</b> ${esc(l.home)}</p></div><div class="row" style="justify-content:center">${p >= 80 && n ? `<a class="btn" href="${n.final ? "#final-" + n.s : "#lesson-" + n.i}">${n.final ? "למבחן השלב" : "לתחנה הבאה: " + en(L[n.i].city)}</a>` : p < 80 ? `<button id="ag">שוב מההתחלה</button>` : ""}<a class="btn o" href="#home">לעמוד הבית</a></div></div>`;
    if ($("#ag")) $("#ag").onclick = () => lesson(l.id); if (p >= 80) party();
  });
}
const result = (title, p, text, links) => { M.innerHTML = `<div class="w n"><h1>${title}</h1><div class="nums"><div><b>${p}</b>ציון</div></div><p>${text}</p><div class="row">${links}</div></div>`; };
const HOME = '<a class="btn o" href="#home">לעמוד הבית</a>';
function place() { run(PLACEMENT, "מבחן רמה", p => { d.lvl = p < 40 ? "A1+" : p < 80 ? "A2" : "B1"; save(); result("הרמה המשוערת שלך: " + d.lvl, p, d.lvl == "B1" ? "אתה חזק בבסיס. נסה את מבחן שלב 1, ואם תעבור תקפוץ ישר לשיחות יומיום." : "נתחיל מהיסודות, בקצב טוב. זה מבחן קצר של קריאה, כתיבה והקשבה. הדיבור לא נמדד בו.", `<a class="btn" href="${d.lvl == "B1" ? "#final-1" : "#lesson-" + ORDER[0]}">${d.lvl == "B1" ? "למבחן שלב 1" : "לשיעור הראשון"}</a>${HOME}`); }, 1); }
function final(s) { if (s > 1 && !passed(s - 1)) return void (location.hash = "map"); const ls = ORDER.filter(i => STG[i] == s).map(i => shuffle(L[i].tasks)); run(shuffle(ls.flatMap(x => x.slice(0, 2)).concat(shuffle(ls.flatMap(x => x.slice(2)))).slice(0, 14)), "מבחן שלב " + s, p => { d.fin[s] = Math.max(d.fin[s] || 0, p); if (p >= 80) touch("lesson"); save(); result(p >= 80 ? `שלב ${s} מאחוריך` : "עוד סיבוב אחד", p, p >= 80 ? s < 7 ? "הבא בתור: " + STAGES[s][0] + "." : "הגעת עד הוואי. עכשיו רק מדברים." : "צריך 80 כדי להמשיך. הטעויות שלך כבר מחכות לתרגול.", (p >= 80 ? '<a class="btn" href="#map">למפה</a>' : '<a class="btn" href="#mistakes">לתרגל את הטעויות</a>') + HOME); if (p >= 80) party(); }, 1); }

// ---------- exercise runner: only first tries score, and a missed question returns at the end ----------
const PRAISE = ["Nice!", "You got it!", "Nailed it!", "Exactly!", "There you go!", "Well done!"];
function run(qs, title, end, test) {
  const q = qs.map(x => ({ x, first: 1 })); let good = 0, combo = 0, seen = 0;
  const next = () => {
    if (!q.length) { const p = Math.round(good / qs.length * 100); d.log.push(`${day()}: ${title}, ${p}`); d.log = d.log.slice(-60); touch(); return end(p); }
    const c = q.shift(), [t, pr, an, why] = c.x, A = an.split("|"), op = c.x[4] && shuffle(c.x[4]), words = shuffle(A[0].split(" ")); let pick = [], tries = 0; seen++;
    M.innerHTML = `<div class="w n"><p>${esc(title)}${combo > 2 ? `, ${combo} ברצף!` : ""}</p><div class="bar"><i style="width:${(seen - 1) / (seen + q.length) * 100}%"></i></div><p style="margin-top:22px">${{ c: "בחר את התשובה", b: "סדר את המילים למשפט", t: "תרגם לאנגלית", l: "הקשב וכתוב מה שמעת" }[t]}${c.first ? "" : ". ננסה שוב את זו"}</p>${pr ? `<p class="q" dir="auto">${esc(pr)}</p>` : ""}${t == "l" ? `<div class="row">${play(an)}${play(an, "לאט", .65)}</div>` : ""}<div id="a"></div><div class="fb" id="r" role="status"></div></div>`;
    scrollTo(0, 0); const a = $("#a"), r = $("#r");
    const fin = (ok, v) => { a.innerHTML = t == "c" ? "" : a.innerHTML; a.querySelectorAll("button,input").forEach(x => x.disabled = true); r.className = "fb " + (ok ? "ok" : "no"); r.innerHTML = `<strong ${ok ? 'class="e"' : ""}>${ok ? PRAISE[seen % PRAISE.length] : "לא הפעם"}</strong><br>${ok ? "" : `כתבת: ${en(v)}<br>הנכון: `}<b>${en(A[0])}</b><br>${esc(why)}<div class="row"><button id="nx">הבא</button>${play(A[0])}</div>`; $("#nx").onclick = next; $("#nx").focus(); };
    const check = v => {
      if (A.some(z => norm(z) == norm(v))) { if (c.first && !tries) { good++; combo++; d.xp += 10; } tone(660, 880); if (c.fix) d.miss = d.miss.filter(m => m[2] != an); fin(1); }
      else { combo = 0; tone(220); if (!test && !tries++ && t != "c") { const w = norm(v).split(" "), z = norm(A[0]).split(" "), k = z.findIndex((y, j) => y != w[j]); r.className = "fb no"; r.innerHTML = `<strong>קרוב. נסה שוב</strong><br>בדוק מהמילה ה-${(k < 0 ? z.length : k) + 1} והלאה.<br>רמז: ${esc(why)}`; pick = []; draw(v); } else { if (!d.miss.some(m => m[2] == an)) d.miss.push(c.x); if (!test) q.push({ x: c.x, fix: c.fix }); fin(0, v); } }
      save();
    };
    const draw = (old = "") => {
      if (t == "c") a.innerHTML = `<div class="opts">${op.map(o => `<button class="o" dir="auto" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
      else if (t == "b") a.innerHTML = `<div class="build e">${pick.map((j, k) => `<button class="s" data-k="${k}">${esc(words[j])}</button>`).join("")}</div><div class="row e">${words.map((w, j) => `<button class="o" data-j="${j}" ${pick.includes(j) ? "disabled" : ""}>${esc(w)}</button>`).join("")}</div><button id="s" ${pick.length < words.length ? "disabled" : ""}>בדוק</button>`;
      else a.innerHTML = `<form><input id="in" class="e" aria-label="התשובה באנגלית" placeholder="Type in English" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(old)}"><button>בדוק</button></form>`;
      a.querySelectorAll("[data-v]").forEach(b => b.onclick = () => check(b.dataset.v));
      a.querySelectorAll("[data-j]").forEach(b => b.onclick = () => { pick.push(+b.dataset.j); draw(); });
      a.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { pick.splice(+b.dataset.k, 1); draw(); });
      if (t == "b") $("#s").onclick = () => check(pick.map(j => words[j]).join(" "));
      const f = a.querySelector("form"); if (f) { f.onsubmit = e => { e.preventDefault(); if ($("#in").value.trim()) check($("#in").value); }; $("#in").focus(); }
    };
    if (title == "תרגול טעויות") c.fix = 1; draw();
  };
  next();
}
document.addEventListener("keydown", e => { if (/^[1-4]$/.test(e.key) && e.target.tagName != "INPUT") $$("[data-v]")[e.key - 1]?.click(); });

// ---------- flashcards ----------
function cards() {
  const c = due()[0];
  if (!c) { M.innerHTML = `<div class="w n"><h1>המילים שלך</h1><p>${Object.keys(d.cards).length ? "סיימת להיום. המילים יחזרו בדיוק לפני שתשכח אותן." : "המילים מכל שיעור יגיעו לכאן, כל אחת עם המשפט שלה."}</p>${Object.entries(d.cards).map(([w, x]) => { const v = L.flatMap(l => l.words).find(v => v[0] == w); return v ? `<div class="ex"><div><div class="e">${esc(w)}</div>${esc(v[2])}</div><span>${x.box > 1 ? "זכור" : "בלמידה"}</span></div>` : ""; }).join("")}<div class="row">${HOME}</div></div>`; return; }
  const l = L.find(l => l.words.some(w => w[0] == c[0])); if (!l) { delete d.cards[c[0]]; save(); return cards(); }
  const v = l.words.find(w => w[0] == c[0]), x = context(l, v[0]);
  M.innerHTML = `<div class="w n"><p>נשארו ${due().length}</p><div class="flash"><div id="b"><p class="q">${esc(v[2])}</p>${x?.[1] ? `<p>${esc(x[1])}</p>` : ""}<p>אמור את זה באנגלית, ואז הפוך.</p><button id="w">הפוך כרטיס</button></div></div></div>`;
  $("#w").onclick = () => { $("#b").innerHTML = `<b class="e">${esc(v[0])}</b><p>(${esc(v[1])})</p>${x ? `<p class="e" style="text-align:center">${esc(x[0])}</p>` : ""}<div class="row" style="justify-content:center">${play(x ? v[0] + ".\n" + x[0] : v[0])}<button id="z" class="o">שכחתי</button><button id="y">ידעתי</button></div>`; const g = k => { const s = d.cards[v[0]]; s.box = k ? Math.min(s.box + 1, 5) : 0; s.due = day(-(k ? [1, 1, 3, 7, 14, 30][s.box] : 1)); if (k) { d.xp += 2; tone(660, 880); } touch(due().length ? "" : "cards"); cards(); }; $("#y").onclick = () => g(1); $("#z").onclick = () => g(0); };
}

// ---------- mistakes ----------
function miss() {
  const g = {}; d.miss.forEach(m => { const l = L.find(l => l.tasks.some(x => x[2] == m[2]) || l.words.some(w => w[0] == m[2])); if (l) g[l.id] = (g[l.id] || 0) + 1; });
  M.innerHTML = `<div class="w n"><h1>הטעויות שלי</h1>${d.miss.length ? `<p>כל טעות נשארת כאן עד שתענה עליה נכון.</p><div class="row"><button id="t">תרגל ${Math.min(d.miss.length, 10)} טעויות</button>${C.sample ? '<button id="ai" class="yb">תרגילים חדשים מהטעויות</button>' : ""}</div>` : "<p>אין טעויות פתוחות. כשתטעה בתרגול, השאלה תגיע לכאן.</p>"}<p id="r" role="status"></p>${Object.entries(g).filter(x => x[1] > 1).map(([i, n]) => `<div class="ex"><span>טעית ${n} פעמים בנושא: <b>${esc(L[i].title)}</b></span><button class="o s" data-w="${i}">חיזוק</button></div>`).join("")}${d.miss.map(m => `<div class="ex"><div><b dir="auto">${esc(m[1] || "הקשבה")}</b><br>${esc(m[3])}</div></div>`).join("")}</div>`;
  const back = p => { touch("fix"); result("התרגול הסתיים", p, d.miss.length ? `נשארו ${d.miss.length} טעויות פתוחות.` : "ניקית את כל הרשימה.", `<a class="btn" href="#mistakes">לרשימה</a>${HOME}`); };
  if (d.miss.length) $("#t").onclick = () => run(d.miss.slice(0, 10), "תרגול טעויות", back);
  $$("[data-w]").forEach(b => b.onclick = () => run(L[b.dataset.w].tasks, "חיזוק: " + L[b.dataset.w].title, back));
  if ($("#ai")) $("#ai").onclick = async e => { const o = $("#r"), b = e.target; b.disabled = true; o.textContent = "כותב לך תרגילים..."; try { const x = await C.sample.json("Create 6 NEW multiple-choice American English exercises for a Hebrew speaker, level " + (d.lvl || "A2") + ", on the same concepts as these mistakes: " + JSON.stringify(d.miss.slice(-8).map(m => [m[1], m[2], m[3]])) + '. Return only a JSON array of {"q":"sentence with ___","a":"correct","w":["wrong","wrong"],"why":"short explanation in Hebrew"}. Exactly one option may be correct.', { cache: false }); const q = (Array.isArray(x) ? x : []).filter(z => z && z.q && z.a && Array.isArray(z.w) && z.w.length).map(z => ["c", String(z.q), String(z.a).replaceAll("|", " "), String(z.why || ""), [z.a, ...z.w].map(String)]); if (!q.length) throw 0; if (b.isConnected) run(q, "תרגול אישי", back); } catch { o.textContent = "לא הצלחתי ליצור תרגילים כרגע. נסה שוב עוד מעט."; b.disabled = false; } };
}

// ---------- AI conversation (only inside claude.ai) ----------
const SC = [["מסיבה", "Small talk with a new friend at a party"], ["מסעדה", "Ordering at a busy restaurant"], ["דירה", "A phone call about renting an apartment"], ["פרויקט AI", "Talking with a developer about an AI project"], ["ישיבת צוות", "A team meeting at work"], ["ויכוח ידידותי", "A friendly debate about technology"]];
function chat() {
  const n = nextStop(), l = L[n?.i ?? ORDER.findLast(isDone) ?? ORDER[0]], S = [["השיעור שלך: " + l.title, `A casual chat that naturally practices this lesson: ${l.ex.map(x => x[0]).join(" ")} Try to use: ${l.words.map(w => w[0]).join(", ")}`], ...SC];
  if (!C.sample) { M.innerHTML = `<div class="w n"><h1>שיחה עם AI</h1><p>השיחה עובדת כשהאתר פתוח מהקישור ב-claude.ai ואתה מחובר, גם בכרום. אם אתה שם עכשיו, היא תופיע תוך כמה שניות.</p><h2>בינתיים, לבד</h2><p>בחר שיחה מהשיעור ושחק בקול את שני הצדדים.</p><div class="row"><a class="btn" href="#lesson-${l.id}">לשיעור</a>${HOME}</div></div>`; return; }
  M.innerHTML = `<div class="w n"><h1>עם מי מדברים היום?</h1><p>כתוב או דבר באנגלית. אם תטעה, תקבל תיקון קצר בעברית.</p><div class="opts">${S.map((x, i) => `<button class="${i ? "o" : ""}" data-c="${i}">${esc(x[0])}</button>`).join("")}</div></div>`;
  $$("[data-c]").forEach(b => b.onclick = () => talk(...S[b.dataset.c]));
}
function talk(name, sc) {
  const h = [{ role: "user", content: `Role-play: ${sc}. You are a friendly American talking to a Hebrew speaker, level ${d.lvl || "A2"}. Use natural American English at that level, 1-3 short sentences, be warm and a little funny, and end with a question. If my last message has a mistake, add a final line starting with "תיקון:" giving the corrected sentence and a short reason in Hebrew. Plain text only. Start now.` }];
  M.innerHTML = `<div class="w n"><h1>${esc(name)}</h1><div class="talk" id="lg" aria-live="polite"></div><p id="r" role="status"></p><form id="cf"><input id="ci" class="e" aria-label="הודעה באנגלית" placeholder="Say something..." autocomplete="off"><div class="row"><button>שלח</button><button type="button" id="cm" class="yb">דבר</button><a class="btn o" href="#chat">החלף שיחה</a></div></form></div>`;
  let busy = false; const r = $("#r"), lg = $("#lg");
  const add = (t, me) => { const x = document.createElement("div"); x.className = me ? "me" : ""; const [e, f] = t.split("תיקון:"); x.textContent = e.trim(); if (f) { const s = document.createElement("small"); s.dir = "auto"; s.textContent = "תיקון: " + f.trim(); x.append(s); } if (!me) { const b = document.createElement("button"); b.className = "o s"; b.textContent = "השמע"; b.dataset.say = e.trim(); b.style.cssText = "display:block;margin-top:8px"; x.append(b); } lg.append(x); x.scrollIntoView({ block: "nearest" }); };
  const ask = async () => { busy = true; r.textContent = "מקליד..."; try { const x = await C.sample(h, { cache: false }); h.push({ role: "assistant", content: x.text }); add(x.text); r.textContent = ""; } catch { r.textContent = "אין תשובה כרגע. לחץ שלח כדי לנסות שוב."; } busy = false; };
  $("#cf").onsubmit = e => { e.preventDefault(); if (busy) return; if (h.at(-1).role == "user") return ask(); const v = $("#ci").value.trim(); if (!v) return; $("#ci").value = ""; h.push({ role: "user", content: v }); add(v, 1); d.xp += 5; touch(h.length > 6 ? "chat" : ""); ask(); };
  $("#cm").onclick = () => { r.textContent = "מקשיב לך..."; listen(t => { $("#ci").value = t; r.textContent = "בדוק ולחץ שלח."; }, t => r.textContent = t, t => $("#ci").value = t); }; ask();
}

// ---------- microphone check ----------
function mic() {
  const want = "I am ready to speak English";
  M.innerHTML = `<div class="w n"><h1>בדיקת מיקרופון</h1><p>לחץ על הכפתור. כשכרום שואל, בחר "אפשר", ואז אמור:</p><div class="sign"><p class="e q" style="text-align:center;margin:auto">${want}</p></div><div class="row"><button id="go" class="yb">הפעל מיקרופון</button></div><div class="fb" id="r" role="status"></div><h2>כרום לא שואל, או שחסמת?</h2><ol><li>לחץ על הסמל שמשמאל לכתובת האתר, למעלה.</li><li>ליד "מיקרופון" בחר "אפשר".</li><li>רענן את הדף ולחץ שוב על הכפתור.</li></ol><p>בטלפון, בדוק גם שלכרום יש הרשאת מיקרופון בהגדרות המכשיר.</p><p><small>כדי להפוך דיבור לטקסט, כרום בדרך כלל שולח את הקול לשירות הזיהוי שלו. האתר עצמו לא שומר הקלטות.</small></p><div class="row">${HOME}</div></div>`;
  const o = $("#r");
  $("#go").onclick = () => { o.className = "fb"; o.textContent = "מקשיב לך..."; listen(t => { o.className = "fb ok"; o.innerHTML = `<strong>המיקרופון עובד</strong><br>שמעתי: ${en(t)}`; tone(660, 880); }, t => { o.className = "fb no"; o.textContent = t; }, t => o.textContent = "שומע: " + t); };
}

// ---------- navigation: the browser's Back button works ----------
const PAGES = { home: ["בית", home], map: ["מפה", map], words: ["מילים", cards], mistakes: ["טעויות", miss], chat: ["שיחה", chat], test: ["מבחן רמה", place], mic: ["מיקרופון", mic] };
const nav = document.getElementById("n"); nav.innerHTML = Object.entries(PAGES).map(([k, v]) => `<a href="#${k}">${v[0]}</a>`).join("");
const route = () => { const [p, x] = location.hash.slice(1).split("-"); stopB.hidden || stopB.click(); nav.querySelectorAll("a").forEach(a => a.toggleAttribute("aria-current", a.hash == "#" + (PAGES[p] ? p : x ? "map" : "home"))); scrollTo(0, 0); p == "lesson" ? lesson(+x) : p == "final" && x >= 1 && x <= 7 ? final(+x) : (PAGES[p] || PAGES.home)[1](); };
addEventListener("hashchange", route);
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash == location.hash) { e.preventDefault(); route(); } });
const snd = document.getElementById("snd"), sl = () => snd.textContent = d.mute ? "צלילים כבויים" : "צלילים פועלים"; sl(); snd.onclick = () => { d.mute = d.mute ? 0 : 1; sl(); save(); tone(660); };
route();
// On its own web address the site can be installed as an app from Chrome's menu.
if (/\.github\.io$/.test(location.hostname)) { const k = document.createElement("link"); k.rel = "manifest"; k.href = "app.webmanifest"; document.head.append(k); }
use("sample").then(x => { C.sample = x; if (x && location.hash == "#chat" && !$("#cf")) chat(); });
use("tts").then(x => { C.tts = x; x?.onState(e => stopB.hidden = e.state == "idle"); });
Promise.all([use("db"), use("user")]).then(async ([b, u]) => { if (!b || !u) return; const ref = b.doc("data/users/" + await u.id() + "/progress"), s = await ref.get(); if (s.metadata?.fromCache) return; if (s.exists) { const c = JSON.parse(s.data().json); if (c.ts > (d.ts || 0)) { d = { ...d, ...c }; put(); sl(); if (/^#?(home|map)?$/.test(location.hash)) route(); } } cloud = ref; if (d.ts) save(); }).catch(() => {});
}
