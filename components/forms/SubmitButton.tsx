"use client";
// A submit button that disables itself and shows "Saving..." while its form's
// Server Action is running. useFormStatus() reads the state of the parent <form>.

import { useFormStatus } from "react-dom";

interface SubmitButtonProps {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "primary" | "danger" | "secondary";
  fullWidth?: boolean;
  pending?: boolean; // optional: pass the pending state yourself (used by ActionForm)
}

const variants = {
  primary: "bg-gold text-night hover:bg-gold-dark",
  danger: "bg-ball text-white hover:bg-rose-800",
  secondary: "border border-slate-300 bg-white text-night hover:border-night",
};

export default function SubmitButton({ children, pendingText = "Saving...", variant = "primary", fullWidth, pending: pendingProp }: SubmitButtonProps) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-lg px-5 py-2.5 text-sm font-bold transition active:scale-95 disabled:cursor-wait disabled:opacity-60 ${variants[variant]} ${fullWidth ? "w-full" : ""}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}
