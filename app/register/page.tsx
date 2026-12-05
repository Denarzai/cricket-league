import type { Metadata } from "next";
import { githubEnabled } from "@/auth";
import AuthCard from "@/components/AuthCard";
import RegisterForm from "@/components/RegisterForm";
import GitHubButton from "@/components/GitHubButton";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthCard title="Join the league" subtitle="Create a free fan account. Your password is stored only as a bcrypt hash.">
      <RegisterForm />
      {githubEnabled && (
        <div className="mt-6 space-y-3">
          <p className="text-center text-xs uppercase tracking-wide text-slate-400">or</p>
          <GitHubButton />
        </div>
      )}
    </AuthCard>
  );
}
