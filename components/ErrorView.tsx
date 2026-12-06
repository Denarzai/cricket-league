"use client";
// Friendly error screen used by every error.tsx file.
// error.tsx MUST be a Client Component (Next.js rule), because it gets the
// `reset` function that re-tries rendering the page in the browser.
// We never show error.message or a stack trace to the user — only a friendly text.

import { useEffect } from "react";
import Link from "next/link";

interface ErrorViewProps {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}

export default function ErrorView({ error, reset, title = "Something went wrong" }: ErrorViewProps) {
  useEffect(() => {
    // Log for developers (browser console). In production Next.js hides the real message
    // and only gives a "digest" id that matches the server log.
    console.error(error);
  }, [error]);

  return (
    <div className="floodlights mx-auto max-w-2xl rounded-3xl p-10 text-center text-white">
      <p className="text-6xl">🌧️</p>
      <h1 className="mt-3 text-4xl font-extrabold">{title}</h1>
      <p className="mt-3 text-slate-300">Rain stopped play. We could not load this page. Please try again in a moment.</p>
      {error.digest && <p className="mt-2 text-xs text-slate-500">Error reference: {error.digest}</p>}
      <div className="mt-6 flex justify-center gap-3">
        <button onClick={reset} className="rounded-lg bg-gold px-6 py-3 font-bold text-night hover:bg-gold-dark">Try again</button>
        <Link href="/" className="rounded-lg border-2 border-white/70 px-6 py-3 font-bold hover:bg-white hover:text-night">Go home</Link>
      </div>
    </div>
  );
}
