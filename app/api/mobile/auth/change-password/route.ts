import { auth } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if (session.user.role !== "TRANSACTOR") return Response.json({ error: "FORBIDDEN" }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "BAD_REQUEST", message: "Body harus JSON." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "BAD_REQUEST" }, { status: 400 });
  const input = body as Record<string, unknown>;
  if (typeof input.currentPassword !== "string" || typeof input.newPassword !== "string" || input.newPassword.length < 12 || input.newPassword.length > 128) {
    return Response.json({ error: "BAD_REQUEST", message: "Kata sandi baru harus memiliki 12–128 karakter." }, { status: 400 });
  }
  try {
    await auth.api.changePassword({
      headers: request.headers,
      body: { currentPassword: input.currentPassword, newPassword: input.newPassword, revokeOtherSessions: true },
    });
  } catch {
    return Response.json({ error: "INVALID_PASSWORD", message: "Kata sandi saat ini tidak benar." }, { status: 400 });
  }
  await db.user.update({ where: { id: session.user.id }, data: { mustChangePassword: false } });
  return Response.json({ data: { passwordChanged: true } });
}
