// Image Capture & Analysis — caption an uploaded food photo.
// HuggingFace: nlpconnect/vit-gpt2-image-captioning
//
// POST  multipart/form-data  { image: File }
// 200   { caption: string }

import { InferenceClient } from "@huggingface/inference";

const MODEL = "nlpconnect/vit-gpt2-image-captioning";

export async function POST(request: Request) {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "HUGGINGFACE_API_KEY is not set in .env" },
      { status: 500 },
    );
  }

  const form = await request.formData();
  const image = form.get("image");
  if (!(image instanceof File)) {
    return Response.json(
      { error: "Send an image file in the `image` field." },
      { status: 400 },
    );
  }

  try {
    const hf = new InferenceClient(apiKey);
    const out = await hf.imageToText({ model: MODEL, data: image });
    return Response.json({ caption: out.generated_text });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Captioning failed." },
      { status: 502 },
    );
  }
}
