"use client";
// Client Component because:
// - every input is "controlled": its value lives in useState and changes on onChange
//   (that is how the total price updates live while you type)
// - quick validation runs in the browser before sending, for instant feedback
//
// NEW in the semester project: the form now really saves. Its action is the
// bookTicketsAction Server Action, which checks login, validates AGAIN on the
// server, works out the price on the server and stores the booking in MongoDB.

import { useActionState, useState } from "react";
import type { MatchWithTeams } from "@/types";
import { formatDate } from "@/lib/utils";
import { standLabels, standPrices } from "@/lib/labels";
import { bookTicketsAction } from "@/app/actions/bookings";
import { initialFormState } from "@/lib/form";
import FormMessage from "./forms/FormMessage";
import SubmitButton from "./forms/SubmitButton";

interface TicketFormProps {
  upcomingMatches: MatchWithTeams[];
  defaultMatchId?: string; // pre-selected from ?match=... in the URL
  defaultName?: string; // filled from the logged-in user
  defaultEmail?: string;
}

// The shape of the form data
interface TicketFormData {
  fullName: string;
  email: string;
  phone: string;
  matchId: string;
  stand: "GENERAL" | "PREMIUM" | "VIP";
  quantity: string; // inputs always give strings, we convert with Number()
  agree: boolean;
}

// One error message per field (only fields with errors are filled)
type FormErrors = Partial<Record<keyof TicketFormData, string>>;

export default function TicketForm({ upcomingMatches, defaultMatchId = "", defaultName = "", defaultEmail = "" }: TicketFormProps) {
  const [form, setForm] = useState<TicketFormData>({
    fullName: defaultName,
    email: defaultEmail,
    phone: "",
    matchId: defaultMatchId,
    stand: "GENERAL",
    quantity: "1",
    agree: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  // state = what the Server Action returned (server-side errors)
  const [state, formAction] = useActionState(bookTicketsAction, initialFormState);

  // Live total price, recalculated on every render (the server calculates it again)
  const total = standPrices[form.stand] * (Number(form.quantity) || 0);

  function getMatchLabel(match: MatchWithTeams) {
    return `Match ${match.matchNo}: ${match.homeTeam.name} vs ${match.awayTeam.name} (${formatDate(match.date)})`;
  }

  // One change handler for all text inputs and selects.
  // The input's "name" tells us which field to update.
  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" }); // clear the error while the user fixes it
  }

  function validate(): FormErrors {
    const newErrors: FormErrors = {};
    const quantity = Number(form.quantity);

    if (form.fullName.trim().length < 3) {
      newErrors.fullName = "Please enter your full name (at least 3 letters).";
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email, e.g. rahul@gmail.com.";
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = "Phone must be a 10-digit Indian mobile number, e.g. 9876543210.";
    }
    if (form.matchId === "") {
      newErrors.matchId = "Please choose a match.";
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      newErrors.quantity = "You can book between 1 and 10 tickets.";
    }
    if (!form.agree) {
      newErrors.agree = "You must accept the stadium rules.";
    }
    return newErrors;
  }

  // Runs before the Server Action. If the browser finds errors we stop here
  // (preventDefault), so the request is never sent.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) e.preventDefault();
  }

  // Show the browser error first, otherwise the error the server sent back
  function errorFor(field: keyof TicketFormData) {
    return errors[field] || state.errors?.[field];
  }

  // ---------- The form ----------
  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-night focus:outline-none focus:ring-2 focus:ring-gold";
  const labelClass = "text-sm font-semibold text-night";
  const errorClass = "mt-1 text-sm font-medium text-ball motion-safe:animate-shake"; // errors shake when they appear

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate // we do our own validation instead of the browser's
      className="grid gap-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8 md:grid-cols-2"
    >
      <div className="md:col-span-2">
        <FormMessage state={state} />
      </div>

      <div>
        <label htmlFor="fullName" className={labelClass}>Full name</label>
        <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} className={inputClass} placeholder="Rahul Sharma" />
        {errorFor("fullName") && <p className={errorClass}>{errorFor("fullName")}</p>}
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} placeholder="rahul@gmail.com" />
        {errorFor("email") && <p className={errorClass}>{errorFor("email")}</p>}
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>Phone number</label>
        <input id="phone" name="phone" value={form.phone} onChange={handleChange} className={inputClass} placeholder="9876543210" />
        {errorFor("phone") && <p className={errorClass}>{errorFor("phone")}</p>}
      </div>

      <div>
        <label htmlFor="matchId" className={labelClass}>Match</label>
        <select id="matchId" name="matchId" value={form.matchId} onChange={handleChange} className={inputClass}>
          <option value="">-- Choose a match --</option>
          {upcomingMatches.map((match) => (
            <option key={match.id} value={match.id}>
              {getMatchLabel(match)}
            </option>
          ))}
        </select>
        {errorFor("matchId") && <p className={errorClass}>{errorFor("matchId")}</p>}
      </div>

      <div>
        <label htmlFor="stand" className={labelClass}>Stand</label>
        <select id="stand" name="stand" value={form.stand} onChange={handleChange} className={inputClass}>
          {(Object.keys(standPrices) as TicketFormData["stand"][]).map((stand) => (
            <option key={stand} value={stand}>
              {standLabels[stand]} (₹{standPrices[stand]} each)
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="quantity" className={labelClass}>Number of tickets</label>
        <input id="quantity" name="quantity" type="number" min={1} max={10} value={form.quantity} onChange={handleChange} className={inputClass} />
        {errorFor("quantity") && <p className={errorClass}>{errorFor("quantity")}</p>}
      </div>

      <div className="md:col-span-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="agree"
            checked={form.agree}
            onChange={(e) => {
              setForm({ ...form, agree: e.target.checked });
              setErrors({ ...errors, agree: "" });
            }}
            className="h-4 w-4 accent-night"
          />
          I accept the stadium rules (no glass bottles, no fireworks).
        </label>
        {errorFor("agree") && <p className={errorClass}>{errorFor("agree")}</p>}
      </div>

      {/* Live total in a dark strip */}
      <div className="flex flex-col gap-3 rounded-xl bg-night p-4 text-white sm:flex-row sm:items-center sm:justify-between md:col-span-2">
        <p>
          <span className="block text-sm text-slate-300">Total ({form.quantity || 0} × {standLabels[form.stand]})</span>
          <span className="font-display text-4xl font-extrabold text-gold">₹{total.toLocaleString()}</span>
        </p>
        <SubmitButton pendingText="Booking...">Book tickets</SubmitButton>
      </div>
    </form>
  );
}
