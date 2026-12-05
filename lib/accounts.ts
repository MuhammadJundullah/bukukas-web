import { auth } from "./auth";
import { db } from "./db";

export type ManagedRole = "PLATFORM_ADMIN" | "ORG_ADMIN" | "TRANSACTOR";

export async function provisionAccount(input: {
  username: string;
  name: string;
  password: string;
  role: ManagedRole;
  organizationId?: string;
  parentAdminId?: string;
}) {
  const username = input.username.trim().toLowerCase();
  const context = await auth.$context;
  const user = await context.internalAdapter.createUser({
    name: input.name.trim(),
    email: `${username}@accounts.bukukas.local`,
    emailVerified: true,
    username,
    role: input.role,
    organizationId: input.organizationId,
    parentAdminId: input.parentAdminId,
    mustChangePassword: true,
  }, { method: "admin" });

  try {
    await context.internalAdapter.linkAccount({
      providerId: "credential",
      accountId: user.id,
      userId: user.id,
      password: await context.password.hash(input.password),
    });
    await db.user.update({
      where: { id: user.id },
      data: {
        role: input.role,
        organizationId: input.organizationId ?? null,
        parentAdminId: input.parentAdminId ?? null,
        mustChangePassword: true,
      },
    });
  } catch (error) {
    await db.user.delete({ where: { id: user.id } });
    throw error;
  }

  return user;
}
