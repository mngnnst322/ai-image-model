// Ingredients Identification — pull the ingredients out of a text description.
// Gemini via shared helper (see app/lib/gemini.ts)
//
// POST  application/json  { text: string }
// 200   { intro: string, items: string[], outro?: string }

import { Type } from "@google/genai";
import { getGemini, GEMINI_MODEL } from "../../lib/gemini";

export async function POST(request: Request) {
  const { text } = (await request.json()) as { text?: string };
  if (!text?.trim()) {
    return Response.json(
      { error: "Send a non-empty `text` field." },
      { status: 400 },
    );
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Identify the cooking ingredients in this food description and return them.\n\nDescription: ${text}`,
      config: {
        systemInstruction:
          "You are a culinary assistant. Extract the list of ingredients from the user's food description. Respond only with the requested JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intro: { type: Type.STRING },
            items: { type: Type.ARRAY, items: { type: Type.STRING } },
            outro: { type: Type.STRING },
          },
          required: ["intro", "items"],
        },
      },
    });

    const result = JSON.parse(response.text ?? "{}");
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Extraction failed.";
    const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
    return Response.json({ error: message }, { status });
  }
}
