// Smart chat assistant.
// Gemini via shared helper (see app/lib/gemini.ts)
//
// POST  application/json  { message: string }
// 200   { reply: string }

import { getGemini, GEMINI_MODEL } from "../../lib/gemini";

export async function POST(request: Request) {
  const { message } = (await request.json()) as { message?: string };
  if (!message?.trim()) {
    return Response.json(
      { error: "Send a non-empty `message` field." },
      { status: 400 },
    );
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: message,
      config: {
        systemInstruction:
          "You are a friendly cooking and food assistant. Keep answers helpful and concise.",
      },
    });
    return Response.json({ reply: response.text ?? "" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Chat failed.";
    const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
    return Response.json({ error: message }, { status });
  }
}
