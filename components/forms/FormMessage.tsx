import type { FormState } from "@/lib/form";

// Green box for success, red box for a general error. Nothing when there is no message.
export default function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`rounded-lg p-3 text-sm font-medium ${state.ok ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-rose-50 text-rose-800 ring-1 ring-rose-200"}`}
    >
      {state.message}
    </p>
  );
}
