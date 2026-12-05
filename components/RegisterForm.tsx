"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import { initialFormState } from "@/lib/form";
import Field from "./forms/Field";
import FormMessage from "./forms/FormMessage";
import SubmitButton from "./forms/SubmitButton";

export default function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialFormState);

  return (
    <form action={formAction} noValidate className="space-y-4">
      <FormMessage state={state} />
      <Field label="Full name" name="name" autoComplete="name" placeholder="Rahul Sharma" defaultValue={state.values?.name} error={state.errors?.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={state.values?.email} error={state.errors?.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" error={state.errors?.password} />
      <p className="-mt-2 text-xs text-slate-500">At least 8 characters, one capital letter and one number.</p>
      <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" error={state.errors?.confirmPassword} />
      <SubmitButton pendingText="Creating account..." fullWidth>
        Create account
      </SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-night underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
