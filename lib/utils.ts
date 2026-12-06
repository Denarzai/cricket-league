// Turns a date into "Sat, 28 Nov 2026". Accepts a Date (from the database) or a string.
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date + "T00:00:00Z") : date;
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Date -> "2026-12-12", the format an <input type="date"> expects
export function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// MongoDB ids are 24 hexadecimal characters. Checking the format first lets us
// answer "not found" for ids like /bookings/abc instead of crashing Prisma.
export function isObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}
