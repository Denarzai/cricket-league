import { NextRequest, NextResponse } from "next/server";
import { jsonError, readJson, serverError } from "@/lib/api";
import { registerSchema, fieldErrors } from "@/lib/validations";
import { registerUser } from "@/lib/users";

// POST /api/register — Public. Same rules as the /register page, for Postman / API clients.
export async function POST(req: NextRequest) {
  try {
    const body = await readJson(req);
    if (!body) return jsonError("Request body must be valid JSON.", 400);

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid registration data.", 400, fieldErrors(parsed.error));

    const { name, email, password } = parsed.data;
    const result = await registerUser(name, email, password);
    if ("error" in result) return jsonError(result.error!, 409); // 409 Conflict = email taken

    return NextResponse.json({ data: result.user }, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
