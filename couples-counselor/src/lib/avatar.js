// AvatarProvider: מה מוצג באזור האווטאר.
//  - css-orb: אנימציית CSS (ברירת מחדל).
//  - tavus: שיחת וידאו בזמן אמת, נפתחת בתוך iframe. הסשן נוצר בשרת (/api/avatar/session).
export const avatarProvider = { name: "css-orb", kind: "css" };

export async function startTavusSession(payload) {
  const r = await fetch("/api/avatar/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, consentShareWithAvatar: true }),
  });
  if (!r.ok) throw new Error("avatar_failed");
  return (await r.json()).url;
}
