"use client";
// Bonus: AI assistant built with the Vercel AI SDK.
// Client Component because it has state (open/closed, typed text, the messages)
// and must update while the answer streams in word by word.
//
// useChat() keeps the list of messages and sends them to POST /api/chat.
// The route answers with a stream, and useChat adds the words to the last message as they arrive.

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

const suggestions = ["Who is top of the points table?", "Who has the most wickets?", "When is the next MI match?"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const { messages, sendMessage, regenerate, clearError, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const busy = status === "submitted" || status === "streaming";
  // Show "Thinking…" until the first words of the answer arrive
  const last = messages[messages.length - 1];
  const answerStarted = last?.role === "assistant" && last.parts.some((p) => p.type === "text" && p.text.length > 0);
  const waiting = status === "submitted" || (status === "streaming" && !answerStarted);

  function send(text: string) {
    if (!text.trim() || busy) return;
    sendMessage({ text });
    setInput("");
  }

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 motion-safe:animate-rise" style={{ animationDuration: "250ms" }}>
          <div className="floodlights px-4 py-3 text-white">
            <p className="font-display text-xl font-bold">Ask the League AI</p>
            <p className="text-xs text-slate-300">Answers come from our live database.</p>
          </div>

          {/* Messages. aria-live makes screen readers read new answers. */}
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-slate-500">Try one of these:</p>
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="block w-full rounded-lg bg-slate-100 px-3 py-2 text-left text-night hover:bg-amber-50">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages
              .filter((m) => m.parts.some((p) => p.type === "text" && p.text.length > 0)) // skip empty bubbles
              .map((m) => (
              <div key={m.id} className={m.role === "user" ? "text-right" : "text-left"}>
                <span className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${m.role === "user" ? "bg-night text-white" : "bg-slate-100 text-night"}`}>
                  {/* A message is made of "parts"; we only show the text parts */}
                  {m.parts.map((part, i) => (part.type === "text" ? <span key={i}>{part.text}</span> : null))}
                </span>
              </div>
            ))}
            {waiting && <p className="animate-pulse text-slate-400">Thinking…</p>}
            {error && (
              <div className="rounded-lg bg-rose-50 p-2 text-rose-700">
                {/* error.message is the short text our route sends (see friendlyError in app/api/chat) */}
                <p>{error.message || "Sorry, the assistant could not answer that."}</p>
                <button
                  onClick={() => {
                    clearError();
                    regenerate(); // sends the last question again
                  }}
                  className="mt-1 font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-slate-100 p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about teams, players, matches…"
              aria-label="Your question"
              maxLength={300}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
            <button type="submit" disabled={busy} className="rounded-lg bg-gold px-3 py-2 text-sm font-bold text-night disabled:opacity-50">
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-night text-2xl text-gold shadow-xl ring-4 ring-gold/40 transition hover:scale-105"
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}
