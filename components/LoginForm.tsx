"use client";
// Client Component only because it uses useActionState to show the result of the
// login Server Action (error messages) without a full page reload.

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { initialFormState } from "@/lib/form";
import Field from "./forms/Field";
import FormMessage from "./forms/FormMessage";
import SubmitButton from "./forms/SubmitButton";

export default function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  // state = whatever loginAction returned last time; formAction = what the <form> calls
  const [state, formAction] = useActionState(loginAction, initialFormState);

  return (
    <form action={formAction} noValidate className="space-y-4">
      <FormMessage state={state} />
      {/* Hidden field: after login, go back to the page the user originally wanted */}
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={state.values?.email} error={state.errors?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" error={state.errors?.password} />
      <SubmitButton pendingText="Logging in..." fullWidth>
        Log in
      </SubmitButton>
      <p className="text-center text-sm text-slate-600">
        New here?{" "}
        <Link href="/register" className="font-semibold text-night underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
