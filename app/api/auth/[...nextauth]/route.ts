// Auth.js handles every /api/auth/* URL for us: sign-in, callback from GitHub,
// sign-out, session, CSRF token, ...
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
