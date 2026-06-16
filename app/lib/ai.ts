// ---------------------------------------------------------------------------
// AI service layer (client side).
//
// Each function calls the matching API route, which talks to the real model:
//   analyzeImage()    -> POST /api/caption        (Gemini vision)
//   recognizeText()   -> POST /api/extract        (Gemini)
//   createFoodImage() -> POST /api/generate-image (HuggingFace)
//   chat()            -> POST /api/chat           (Gemini)
// ---------------------------------------------------------------------------

export type IngredientGroup = { group: string; items: string[] };

export type AnalysisResult = {
  intro: string;
  groups: IngredientGroup[];
};

export type IngredientResult = {
  intro: string;
  items: string[];
  outro?: string;
};

export type ImageResult = {
  title: string;
  url: string;
};

/** Read the JSON body and throw the API's error message on a failed response. */
async function unwrap(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

/** Image Capture & Analysis — describe what is in an uploaded food photo. */
export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch("/api/caption", { method: "POST", body: form });
  return unwrap(res);
}

/** Ingredients Identification — pull the ingredients out of a text description. */
export async function recognizeText(text: string): Promise<IngredientResult> {
  const res = await fetch("/api/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  return unwrap(res);
}

/** Food Image Generation — make a food image from a text description. */
export async function createFoodImage(prompt: string): Promise<ImageResult> {
  const res = await fetch("/api/generate-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  return unwrap(res);
}

/** Smart chat assistant. */
export async function chat(message: string): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  const data = await unwrap(res);
  return data.reply ?? "";
}
