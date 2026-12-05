import { auth } from "./auth";

export async function getTransactor(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return { response: Response.json({ error: "UNAUTHORIZED", message: "Login diperlukan." }, { status: 401 }) } as const;
  if (session.user.role !== "TRANSACTOR" || !session.user.organizationId) {
    return { response: Response.json({ error: "FORBIDDEN", message: "API pencatatan hanya tersedia untuk akun pencatat." }, { status: 403 }) } as const;
  }
  if (session.user.mustChangePassword) {
    return { response: Response.json({ error: "PASSWORD_CHANGE_REQUIRED", message: "Ganti kata sandi sementara sebelum mencatat transaksi." }, { status: 403 }) } as const;
  }
  return { user: { id: session.user.id, organizationId: session.user.organizationId } } as const;
}

export function badRequest(message: string) {
  return Response.json({ error: "BAD_REQUEST", message }, { status: 400 });
}
