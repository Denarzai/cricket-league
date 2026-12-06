"use client";
// Last safety net: replaces the WHOLE page (including the root layout) if the layout itself crashes.
// It must render its own <html> and <body>.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", textAlign: "center", padding: "4rem" }}>
        <h1>Something went wrong</h1>
        <p>Please try again in a moment.</p>
        <button onClick={reset} style={{ padding: "0.6rem 1.2rem", marginTop: "1rem" }}>Try again</button>
      </body>
    </html>
  );
}
