"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth";
import { db } from "../../lib/db";

export async function changePassword(formData: FormData) {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");
  if (newPassword.length < 12 || newPassword.length > 128) redirect("/change-password?error=length");
  if (newPassword !== confirmation) redirect("/change-password?error=mismatch");

  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) redirect("/login");
  if (session.user.role === "TRANSACTOR") redirect("/mobile-only");

  try {
    await auth.api.changePassword({
      headers: requestHeaders,
      body: { currentPassword, newPassword, revokeOtherSessions: true },
    });
  } catch {
    redirect("/change-password?error=invalid");
  }
  await db.user.update({ where: { id: session.user.id }, data: { mustChangePassword: false } });
  redirect("/");
}
