import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { bearer, username } from "better-auth/plugins";
import { db } from "./db";

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("BETTER_AUTH_SECRET wajib diatur di environment production.");
}
const baseURL = process.env.BETTER_AUTH_URL ?? (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build" ? "http://localhost:3000" : undefined);
if (!baseURL && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("BETTER_AUTH_URL wajib diatur di environment production.");
}

export const auth = betterAuth({
  appName: "BukuKas",
  baseURL,
  secret: secret ?? "bukukas-local-development-secret-change-before-deploy-2026",
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    // The bootstrap account uses the requested temporary password "admin".
    // All user provisioning flows require a 12-character temporary password.
    minPasswordLength: 5,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      mustChangePassword: { type: "boolean", required: false, defaultValue: false, input: false },
      role: { type: "string", required: false, defaultValue: "TRANSACTOR", input: false },
      organizationId: { type: "string", required: false, input: false },
      parentAdminId: { type: "string", required: false, input: false },
    },
  },
  plugins: [username({ displayUsername: false }), bearer()],
  disabledPaths: ["/is-username-available"],
  advanced: {
    cookiePrefix: "bukukas",
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  rateLimit: { enabled: true },
});
