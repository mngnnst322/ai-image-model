// Food Image Generation — make a food image from a text description.
// HuggingFace: openfree/flux-chatgpt-ghibli-lora
//
// POST  application/json  { prompt: string }
// 200   { title: string, url: string }   // url is a base64 data URL

import { InferenceClient } from "@huggingface/inference";

const MODEL = "openfree/flux-chatgpt-ghibli-lora";

export async function POST(request: Request) {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "HUGGINGFACE_API_KEY is not set in .env" },
      { status: 500 },
    );
  }

  const { prompt } = (await request.json()) as { prompt?: string };
  if (!prompt?.trim()) {
    return Response.json(
      { error: "Send a non-empty `prompt` field." },
      { status: 400 },
    );
  }

  try {
    const hf = new InferenceClient(apiKey);
    // dataUrl always renders in <img src>, regardless of the provider.
    const url = await hf.textToImage(
      { model: MODEL, inputs: prompt },
      { outputType: "dataUrl" },
    );
    return Response.json({ title: prompt, url });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Image generation failed." },
      { status: 502 },
    );
  }
}
