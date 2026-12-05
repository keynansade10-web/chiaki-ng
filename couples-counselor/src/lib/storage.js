// שמירה מוצפנת (AES-GCM) בדפדפן. המפתח אינו ניתן לייצוא ושמור ב-IndexedDB.
// שמירה מתבצעת רק לאחר הסכמה מפורשת. wipe() מוחק הכול.
const LS_KEY = "couples-counselor:state";
const DB = "couples-counselor";

const openDb = () =>
  new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("keys");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
const idb = async (mode, fn) => {
  const db = await openDb();
  return new Promise((res, rej) => {
    const req = fn(db.transaction("keys", mode).objectStore("keys"));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
};
async function getKey() {
  let key = await idb("readonly", (s) => s.get("main"));
  if (!key) {
    key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    await idb("readwrite", (s) => s.put(key, "main"));
  }
  return key;
}
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function saveState(state) {
  const key = await getKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(state));
  const enc = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
  localStorage.setItem(LS_KEY, JSON.stringify({ iv: b64(iv), data: b64(enc) }));
}

export async function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const { iv, data } = JSON.parse(raw);
    const key = await getKey();
    const dec = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, key, unb64(data));
    return JSON.parse(new TextDecoder().decode(dec));
  } catch {
    return null;
  }
}

export async function wipeAll() {
  localStorage.removeItem(LS_KEY);
  try {
    await new Promise((res) => {
      const r = indexedDB.deleteDatabase(DB);
      r.onsuccess = r.onerror = r.onblocked = () => res();
    });
  } catch {}
}
