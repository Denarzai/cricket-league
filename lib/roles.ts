// Small role helpers with NO database code, so proxy.ts can import them too.

export type AppRole = "USER" | "MANAGER" | "ADMIN";

// Where each role lands after logging in
export function dashboardPathFor(role: AppRole | undefined): string {
  if (role === "ADMIN") return "/admin";
  if (role === "MANAGER") return "/manager";
  return "/dashboard";
}
