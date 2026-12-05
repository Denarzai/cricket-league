// The object every Server Action returns to its form.
// useActionState() in the form keeps the last one, so the form can show
// a success message, a general error, or an error under each field.
export type FormState = {
  ok?: boolean;
  message?: string; // shown at the top of the form (green when ok, red otherwise)
  errors?: Record<string, string>; // field name -> message under that input
  // What the user typed, sent back so the form can refill its inputs after an error
  // (React resets a form after its action runs). Never includes passwords.
  values?: Record<string, string>;
};

export const initialFormState: FormState = {};
