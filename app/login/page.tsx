import type { Metadata } from "next";
import { githubEnabled } from "@/auth";
import AuthCard from "@/components/AuthCard";
import LoginForm from "@/components/LoginForm";
import GitHubButton from "@/components/GitHubButton";

export const metadata: Metadata = { title: "Log in" };

// searchParams is a Promise in Next.js 16. callbackUrl is set by proxy.ts
// when a logged-out user tried to open a protected page.
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const { callbackUrl } = await searchParams;

  return (
    <AuthCard title="Welcome back" subtitle="Log in to book tickets, save your Fantasy XI and see your bookings.">
      {callbackUrl && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          Please log in to continue to <b>{callbackUrl}</b>.
        </p>
      )}
      <LoginForm callbackUrl={callbackUrl} />
      {githubEnabled && (
        <div className="mt-6 space-y-3">
          <p className="text-center text-xs uppercase tracking-wide text-slate-400">or</p>
          <GitHubButton callbackUrl={callbackUrl} />
        </div>
      )}
    </AuthCard>
  );
}
