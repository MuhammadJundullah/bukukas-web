"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../../lib/auth";
import { provisionAccount } from "../../../lib/accounts";

export async function createAccount(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "ORG_ADMIN" || !session.user.organizationId) redirect("/");

  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!/^[a-z0-9_.]{3,30}$/.test(username) || !name || name.length > 100) redirect("/admin/users?error=details");
  if (password.length < 12 || password.length > 128) redirect("/admin/users?error=password");

  try {
    await provisionAccount({
      username,
      name,
      password,
      role: "TRANSACTOR",
      organizationId: session.user.organizationId,
      parentAdminId: session.user.id,
    });
  } catch {
    redirect("/admin/users?error=exists");
  }
  redirect(`/admin/users?created=${encodeURIComponent(username)}`);
}
