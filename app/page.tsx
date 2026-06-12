import AiTools from "./components/ai-tools";
import ChatAssistant from "./components/chat-assistant";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-zinc-900">
      {/* Top bar */}
      <header className="border-b border-zinc-200 px-8 py-4">
        <span className="text-xl font-bold">AI tools</span>
      </header>

      {/* Main */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">
        <AiTools />
      </main>

      {/* Floating chat assistant */}
      <ChatAssistant />
    </div>
  );
}
