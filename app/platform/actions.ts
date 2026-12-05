"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth";
import { provisionAccount } from "../../lib/accounts";
import { db } from "../../lib/db";

export async function createOrganization(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "PLATFORM_ADMIN") redirect("/");

  const name = String(formData.get("organizationName") ?? "").trim();
  const adminName = String(formData.get("adminName") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const slug = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  if (!name || name.length > 120 || !slug || !adminName || adminName.length > 100 || !/^[a-z0-9_.]{3,30}$/.test(username)) redirect("/platform?error=details");
  if (password.length < 12 || password.length > 128) redirect("/platform?error=password");

  let organizationId: string | undefined;
  try {
    const organization = await db.organization.create({ data: { name, slug } });
    organizationId = organization.id;
    await provisionAccount({ username, name: adminName, password, role: "ORG_ADMIN", organizationId });
  } catch {
    if (organizationId) await db.organization.delete({ where: { id: organizationId } }).catch(() => undefined);
    redirect("/platform?error=exists");
  }
  redirect(`/platform?created=${encodeURIComponent(name)}`);
}
