import { auth } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if (session.user.role !== "TRANSACTOR" || !session.user.organizationId) return Response.json({ error: "FORBIDDEN" }, { status: 403 });
  const organization = await db.organization.findUnique({ where: { id: session.user.organizationId }, select: { id: true, name: true } });
  return Response.json({ data: { id: session.user.id, username: session.user.username, name: session.user.name, mustChangePassword: session.user.mustChangePassword, organization } });
}
