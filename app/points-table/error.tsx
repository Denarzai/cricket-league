"use client";

import ErrorView from "@/components/ErrorView";

// Shown automatically if this route throws (e.g. the database is down)
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView error={error} reset={reset} title="Could not load the points table" />;
}
