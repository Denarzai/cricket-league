"use client";
// One reusable form for the admin and manager pages.
// The page (a Server Component) writes the inputs as children and passes a Server Action.
// This small Client Component only adds useActionState, so it can show the
// success / error message the action returns, and a pending submit button.

import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/form";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

interface ActionFormProps {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  variant?: "primary" | "danger" | "secondary";
  className?: string;
}

export default function ActionForm({ action, children, submitLabel, variant = "primary", className = "" }: ActionFormProps) {
  // isPending is true while the Server Action runs
  const [state, formAction, isPending] = useActionState(action, {});

  // We submit through onSubmit instead of <form action> because React clears a
  // form after its action finishes. That would wipe what the admin typed when the
  // server says "Please fix the errors". This way the inputs keep their values.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={`space-y-3 ${className}`}>
      {children}
      <FormMessage state={state} />
      {/* Field errors from the server's Zod validation */}
      {state.errors && (
        <ul className="list-inside list-disc text-sm text-ball">
          {Object.entries(state.errors).map(([field, msg]) => (
            <li key={field}>{msg}</li>
          ))}
        </ul>
      )}
      <SubmitButton variant={variant} pending={isPending}>{submitLabel}</SubmitButton>
    </form>
  );
}
