// Image Capture & Analysis — analyze an uploaded photo with Gemini vision.
// Gemini (multimodal) via shared helper (see app/lib/gemini.ts)
//
// POST  multipart/form-data  { image: File }
// 200   { intro: string, groups: { group: string, items: string[] }[] }

import { Type } from "@google/genai";
import { getGemini, GEMINI_MODEL } from "../../lib/gemini";

export async function POST(request: Request) {
  const form = await request.formData();
  const image = form.get("image");
  if (!(image instanceof File)) {
    return Response.json(
      { error: "Send an image file in the `image` field." },
      { status: 400 },
    );
  }

  try {
    const data = Buffer.from(await image.arrayBuffer()).toString("base64");
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        { inlineData: { mimeType: image.type || "image/jpeg", data } },
        {
          text: "Analyze this photo. List the actual food items and ingredients you can see, grouped by category (e.g. Vegetables, Proteins, Fruits).",
        },
      ],
      config: {
        systemInstruction:
          "You are a food image analyst. Describe ONLY what is genuinely visible in the provided image. If the image contains no food at all, say so honestly in `intro` and return an empty `groups` array. Never invent items that are not in the picture. Respond only with the requested JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intro: { type: Type.STRING },
            groups: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  group: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["group", "items"],
              },
            },
          },
          required: ["intro", "groups"],
        },
      },
    });

    const result = JSON.parse(response.text ?? "{}");
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed.";
    const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
    return Response.json({ error: message }, { status });
  }
}
