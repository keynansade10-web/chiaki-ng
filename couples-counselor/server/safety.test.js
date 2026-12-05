import test from "node:test";
import assert from "node:assert";
import { detectSafetyRisk } from "./safety.js";

test("מזהה אלימות ואיומים", () => {
  for (const t of ["הוא מרביץ לי", "היא איימה עליי אתמול", "אני מפחדת ממנו", "אני רוצה להתאבד", "יש אלימות בבית"])
    assert.ok(detectSafetyRisk(t), t);
});
test("לא מסמן שיחה רגילה", () => {
  for (const t of ["הוא לא מקשיב לי", "אנחנו רבים על הכסף", "הרגשתי לבד בארוחה"])
    assert.ok(!detectSafetyRisk(t), t);
});
