// ---------------------------------------------------------------------------
// AI service layer (MOCK).
//
// These functions currently return canned data after a short delay so the
// front-end can be built and reviewed without any API keys or a database.
//
// Later each one will be swapped for a real call, keeping the same signature:
//   analyzeImage()    -> HuggingFace  nlpconnect/vit-gpt2-image-captioning
//   recognizeText()   -> Gemini       @google/generative-ai
//   createFoodImage() -> HuggingFace  openfree/flux-chatgpt-ghibli-lora
//   chat()            -> Gemini       @google/generative-ai
// ---------------------------------------------------------------------------

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

/** Image Capture & Analysis — describe what is in an uploaded food photo. */
export async function analyzeImage(_file: File): Promise<AnalysisResult> {
  await delay(1600);
  return {
    intro: "Here's a breakdown of the items visible in the image:",
    groups: [
      {
        group: "Vegetables",
        items: [
          "Red cabbage (purple cabbage)",
          "Broccolini (a type of broccoli)",
          "Bok choy (a type of Chinese cabbage)",
        ],
      },
      { group: "Proteins", items: ["Salmon fillet", "Eggs"] },
      { group: "Fruits", items: ["Avocado", "Apples"] },
      {
        group: "Grains/Seeds",
        items: [
          "Cooked or raw brown rice (possibly whole grain)",
          "Whole grains (possibly farro or another type)",
          "Chia seeds (in a small bowl)",
        ],
      },
      { group: "Snacks/Treats", items: ["Pistachios (nuts)", "Dark chocolate"] },
    ],
  };
}

/** Ingredients Identification — pull the ingredients out of a text description. */
export async function recognizeText(_text: string): Promise<IngredientResult> {
  await delay(1600);
  return {
    intro:
      "Here's a quick summary of the ingredients you used for your Spaghetti Carbonara:",
    items: [
      "Spaghetti",
      "Eggs",
      "Parmesan cheese",
      "Pancetta",
      "Black pepper",
      "Garlic",
      "Salt (a pinch)",
    ],
    outro: "Simple, classic, and delicious!",
  };
}

/** Food Image Generation — make a food image from a text description. */
export async function createFoodImage(_prompt: string): Promise<ImageResult> {
  await delay(2000);
  return {
    title: "Pasta carbonara",
    url: "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80",
  };
}

/** Smart chat assistant. */
export async function chat(_message: string): Promise<string> {
  await delay(1400);
  return `Spaghetti Carbonara — A Comforting Italian Classic

A steaming plate of spaghetti, perfectly al dente, glistens with a silky, golden sauce that clings to every strand. This luscious sauce is made from fresh egg yolks and finely grated Parmesan cheese (or traditionally, Pecorino Romano), emulsified into a rich, velvety coating using the gentle heat of the just-drained pasta.`;
}
