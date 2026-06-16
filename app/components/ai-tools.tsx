"use client";

import { useState } from "react";
import {
  analyzeImage,
  recognizeText,
  createFoodImage,
  type AnalysisResult,
  type IngredientResult,
  type ImageResult,
} from "../lib/ai";
import {
  SparklesIcon,
  RefreshIcon,
  TrashIcon,
  FileTextIcon,
  ImageIcon,
  SpinnerIcon,
} from "./icons";

type TabId = "analysis" | "ingredient" | "creator";

const TABS: { id: TabId; label: string }[] = [
  { id: "analysis", label: "Image analysis" },
  { id: "ingredient", label: "Ingredient recognition" },
  { id: "creator", label: "Image creator" },
];

export default function AiTools() {
  const [active, setActive] = useState<TabId>("analysis");

  return (
    <div className="w-full">
      {/* Tab switcher */}
      <div className="mb-8 flex justify-center">
        <div className="inline-flex gap-1 rounded-xl bg-zinc-100 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActive(tab.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                active === tab.id
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {active === "analysis" && <ImageAnalysisTool />}
      {active === "ingredient" && <IngredientTool />}
      {active === "creator" && <ImageCreatorTool />}
    </div>
  );
}

// --- Shared building blocks -------------------------------------------------

function ToolHeader({
  title,
  description,
  onReset,
  active,
}: {
  title: string;
  description: string;
  onReset: () => void;
  active: boolean;
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <h2 className="flex items-center gap-2.5 text-2xl font-bold text-zinc-900">
          <SparklesIcon className="size-6" />
          {title}
        </h2>
        <button
          onClick={onReset}
          aria-label="Reset"
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            active
              ? "border-zinc-900 bg-zinc-900 text-white"
              : "border-zinc-200 text-zinc-300 hover:text-zinc-500"
          }`}
        >
          <RefreshIcon className="size-5" />
        </button>
      </div>
      <p className="mt-4 text-zinc-500">{description}</p>
    </>
  );
}

function GenerateButton({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <div className="mt-6 flex justify-end">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`rounded-xl px-7 py-3 text-sm font-medium text-white transition-colors ${
          disabled
            ? "cursor-not-allowed bg-zinc-400"
            : "bg-zinc-900 hover:bg-zinc-800"
        }`}
      >
        Generate
      </button>
    </div>
  );
}

function SectionHeading({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <h3 className="mt-10 flex items-center gap-2.5 text-2xl font-bold text-zinc-900">
      {icon}
      {children}
    </h3>
  );
}

// --- Tool 1: Image analysis -------------------------------------------------

function ImageAnalysisTool() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function pickFile(f: File) {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus("idle");
    setResult(null);
  }

  function clearFile() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setStatus("idle");
    setResult(null);
  }

  async function generate() {
    if (!file) return;
    setStatus("working");
    setError(null);
    try {
      const res = await analyzeImage(file);
      setResult(res);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <section>
      <ToolHeader
        title="Image analysis"
        description="Upload a food photo, and AI will detect the ingredients."
        onReset={clearFile}
        active={status === "done"}
      />

      <div className="mt-5">
        {!preview ? (
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-200 px-4 py-3.5 text-sm hover:border-zinc-300">
            <span className="font-semibold text-zinc-900">Choose File</span>
            <span className="text-zinc-400">JPG , PNG</span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pickFile(f);
              }}
            />
          </label>
        ) : (
          <div className="relative w-40 overflow-hidden rounded-xl border border-zinc-200 p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Selected food"
              className="h-32 w-full rounded-lg object-cover"
            />
            <button
              onClick={clearFile}
              aria-label="Remove image"
              className="absolute bottom-3 right-3 flex size-8 items-center justify-center rounded-lg bg-white/90 text-zinc-700 shadow-sm hover:bg-white"
            >
              <TrashIcon className="size-4" />
            </button>
          </div>
        )}
      </div>

      <GenerateButton
        disabled={!file || status === "working"}
        onClick={generate}
      />

      <SectionHeading icon={<FileTextIcon className="size-6" />}>
        Here is the summary
      </SectionHeading>

      {status === "idle" && (
        <p className="mt-4 text-zinc-500">
          First, enter your image to recognize an ingredients.
        </p>
      )}

      {status === "working" && (
        <p className="mt-4 text-zinc-500">Working ...</p>
      )}

      {status === "error" && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {status === "done" && result && (
        <div className="mt-4 rounded-xl border border-zinc-200 p-5 text-zinc-800">
          <p>{result.intro}</p>
          <ul className="mt-2 space-y-1.5">
            {result.groups.map((g) => (
              <li key={g.group}>
                <span className="font-bold">{g.group}:</span>
                <ul className="ml-6 mt-1 list-disc space-y-1">
                  {g.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

// --- Tool 2: Ingredient recognition -----------------------------------------

function IngredientTool() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [result, setResult] = useState<IngredientResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setText("");
    setStatus("idle");
    setResult(null);
  }

  async function generate() {
    if (!text.trim()) return;
    setStatus("working");
    setError(null);
    try {
      const res = await recognizeText(text);
      setResult(res);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <section>
      <ToolHeader
        title="Ingredient recognition"
        description="Describe the food, and AI will detect the ingredients."
        onReset={reset}
        active={status === "done"}
      />

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Орц тодорхойлох"
        rows={4}
        className="mt-5 w-full resize-none rounded-xl border border-zinc-200 px-4 py-3 text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
      />

      <GenerateButton
        disabled={!text.trim() || status === "working"}
        onClick={generate}
      />

      <SectionHeading icon={<FileTextIcon className="size-6" />}>
        Identified Ingredients
      </SectionHeading>

      {status === "idle" && (
        <p className="mt-4 text-zinc-500">
          First, enter your text to recognize an ingredients.
        </p>
      )}

      {status === "working" && (
        <div className="mt-4">
          <p className="text-zinc-500">Working on your image just wait for moment</p>
          <SpinnerIcon className="mx-auto mt-8 size-8 animate-spin text-zinc-800" />
        </div>
      )}

      {status === "error" && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {status === "done" && result && (
        <div className="mt-4 rounded-xl border border-zinc-200 p-5 text-zinc-800">
          <p>{result.intro}</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            {result.items.map((item) => (
              <li key={item} className="font-bold">
                {item}
              </li>
            ))}
          </ul>
          {result.outro && <p className="mt-4">{result.outro}</p>}
        </div>
      )}
    </section>
  );
}

// --- Tool 3: Image creator --------------------------------------------------

function ImageCreatorTool() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [result, setResult] = useState<ImageResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setText("");
    setStatus("idle");
    setResult(null);
  }

  async function generate() {
    if (!text.trim()) return;
    setStatus("working");
    setError(null);
    try {
      const res = await createFoodImage(text);
      setResult(res);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <section>
      <ToolHeader
        title="Food image creator"
        description="What food image do you want? Describe it briefly."
        onReset={reset}
        active={status === "done"}
      />

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Хоолны тайлбар"
        rows={4}
        className="mt-5 w-full resize-none rounded-xl border border-zinc-200 px-4 py-3 text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
      />

      <GenerateButton
        disabled={!text.trim() || status === "working"}
        onClick={generate}
      />

      <SectionHeading icon={<ImageIcon className="size-6" />}>
        Result
      </SectionHeading>

      {status === "idle" && (
        <p className="mt-4 text-zinc-500">
          First, enter your text to generate an image.
        </p>
      )}

      {status === "working" && (
        <div className="mt-4">
          <p className="text-zinc-500">Working on your image just wait for moment</p>
          <SpinnerIcon className="mx-auto mt-8 size-8 animate-spin text-zinc-800" />
        </div>
      )}

      {status === "error" && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {status === "done" && result && (
        <div className="mt-4 rounded-xl border border-zinc-200 p-4">
          <p className="font-semibold text-zinc-900">{result.title}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.url}
            alt={result.title}
            className="mt-3 w-full max-w-md rounded-xl object-cover"
          />
        </div>
      )}
    </section>
  );
}
