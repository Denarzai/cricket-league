"use server";
// Server Actions for register, login and logout.
// "use server" means these functions run ONLY on the server. The form calls
// them directly; Next.js sends the form data with a POST request for us.

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema, fieldErrors } from "@/lib/validations";
import { registerUser } from "@/lib/users";
import { dashboardPathFor } from "@/lib/roles";
import type { FormState } from "@/lib/form";

// Only allow callback URLs on our own site ("/dashboard/..."), never "https://evil.com".
// Otherwise someone could send a login link that redirects to a fake site (open redirect).
function safeCallback(url: FormDataEntryValue | null): string | null {
  const value = typeof url === "string" ? url : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { name: String(formData.get("name") ?? ""), email: String(formData.get("email") ?? "") };
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error), values };
  }

  const { name, email, password } = parsed.data;
  const result = await registerUser(name, email, password);
  if ("error" in result) {
    return { message: result.error, errors: { email: result.error! }, values }; // duplicate email
  }

  // Log the new user in straight away. signIn() redirects by throwing a special
  // "redirect" error, so it must NOT be inside a try/catch that swallows it.
  await signIn("credentials", { email, password, redirectTo: "/dashboard?welcome=1" });
  return { ok: true };
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { message: "Please fix the errors below.", errors: fieldErrors(parsed.error), values };
  }

  const { email, password } = parsed.data;

  // Where to go after login: the page they wanted (callbackUrl) or their role's dashboard
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const redirectTo = safeCallback(formData.get("callbackUrl")) ?? dashboardPathFor(user?.role);

  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    // Wrong email or password -> Auth.js throws CredentialsSignin
    if (error instanceof AuthError) {
      return { message: "Incorrect email or password. Please try again.", values };
    }
    throw error; // this is the redirect "error" after a successful login: let it through
  }
  return { ok: true };
}

export async function githubLoginAction(formData: FormData) {
  await signIn("github", { redirectTo: safeCallback(formData.get("callbackUrl")) ?? "/dashboard" });
}

// Logout: deletes the session cookie and goes back to the home page
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
