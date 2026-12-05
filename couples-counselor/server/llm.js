// ממשק ספק מודל שפה. כדי להחליף ספק מספיק לממש { complete({system, messages, maxTokens}) -> string }.
import Anthropic from "@anthropic-ai/sdk";

export function createAnthropicProvider({ apiKey, model }) {
  const client = new Anthropic({ apiKey });
  return {
    name: "anthropic",
    async complete({ system, messages, maxTokens = 400 }) {
      const res = await client.messages.create({ model, max_tokens: maxTokens, system, messages });
      return res.content.filter((b) => b.type === "text").map((b) => b.text).join("").trim();
    },
  };
}

// ספק דמה להרצה בלי מפתח, כדי שאפשר יהיה לעבור את כל הזרימה. מסומן בבירור בממשק.
export function createMockProvider() {
  return {
    name: "mock",
    async complete({ messages, maxTokens }) {
      if (maxTokens > 500) {
        return JSON.stringify({
          topics: ["תחושת ניתוק", "רצון להבין ולהיות מובנים"],
          requests: {},
          exercise: "הקדישו הערב עשר דקות: כל אחד מספר רגע אחד מהיום שבו הרגיש קרוב, והשני רק מקשיב ואומר 'שמעתי אותך'.",
        });
      }
      const last = messages[messages.length - 1]?.content || "";
      const who = /^\[([^\]]+)\]/.exec(last)?.[1] || "";
      return `${who ? who + ", " : ""}תודה ששיתפת. (מצב הדגמה: לא הוגדר מפתח API.) איך הרגשת ברגע הזה בתוכך?`;
    },
  };
}
