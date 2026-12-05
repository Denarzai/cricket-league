"use client";
// Client Component: asks "Are you sure?" and then calls the cancel Server Action.

import { useState, useTransition } from "react";
import { cancelBookingAction } from "@/app/actions/bookings";

export default function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleClick() {
    if (!confirm("Cancel this booking? This cannot be undone.")) return;
    startTransition(async () => {
      const result = await cancelBookingAction(bookingId);
      setMessage(result.message ?? "");
    });
  }

  return (
    <div className="space-y-2">
      <button onClick={handleClick} disabled={isPending} className="w-full rounded-lg bg-ball px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-60">
        {isPending ? "Cancelling..." : "Cancel booking"}
      </button>
      {message && <p className="text-sm font-medium">{message}</p>}
    </div>
  );
}
