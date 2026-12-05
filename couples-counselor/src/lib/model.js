// מודל נתונים ניטרלי מגדרית: אין husband/wife. כל משתתף הוא participant.
export const RELATIONSHIP_TYPES = { couple_man_woman: "זוג גבר-אישה" }; // שלב 1. בהמשך: זוג גברים, זוג נשים, אישי...
export const GENDER_FORMS = { male: "פנייה בלשון זכר", female: "פנייה בלשון נקבה", other: "אחר / לשון ניטרלית" };

export const newParticipant = (id, role) => ({ id, name: "", gender: "other", role });

export const initialState = () => ({
  screen: "home",
  consent: false,
  relationship_type: "couple_man_woman",
  couple: { years: "", kids: false, reason: "" },
  participants: [newParticipant("p1", "partner"), newParticipant("p2", "partner")],
  answers: {},
  messages: [], // { role: 'user'|'assistant', speakerId?, content, safety? }
  safetyStop: false,
  summary: null,
});

// ניסוח שאלות לפי צורת הפנייה של הנשאל/ת
const pick = (g, m, f, o) => (g === "male" ? m : g === "female" ? f : o);
export const questionnaire = (g) => [
  { id: "bothers", text: pick(g, "מה הכי מפריע לך בזוגיות כרגע?", "מה הכי מפריע לך בזוגיות כרגע?", "מה הכי מפריע בזוגיות כרגע?") },
  { id: "good_moment", text: pick(g, "רגע שאתה זוכר לטובה מהקשר", "רגע שאת זוכרת לטובה מהקשר", "רגע שאת/ה זוכר/ת לטובה מהקשר") },
  { id: "lonely_moment", text: pick(g, "רגע שבו הרגשת לבד או לא מובן", "רגע שבו הרגשת לבד או לא מובנת", "רגע שבו הרגשת לבד או לא מובן/ת") },
  { id: "wants_understood", text: pick(g, "מה אתה רוצה שבת הזוג תבין עליך?", "מה את רוצה שבן הזוג יבין עלייך?", "מה את/ה רוצה שבן/בת הזוג יבין/תבין עלייך?") },
  { id: "goal", text: "מה המטרה שלך מהייעוץ?" },
];
