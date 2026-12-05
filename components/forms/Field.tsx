// A labelled input with its error message underneath. Used by most forms.
// It is NOT a client component: it only renders HTML.

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  error?: string;
}

export const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-night focus:border-night focus:outline-none focus:ring-2 focus:ring-gold";

export default function Field({ label, name, error, ...inputProps }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold text-night">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={inputClass}
        {...inputProps}
      />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm font-medium text-ball motion-safe:animate-shake">
          {error}
        </p>
      )}
    </div>
  );
}
