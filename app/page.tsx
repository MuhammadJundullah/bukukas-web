import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "../lib/auth";

export default function Home() {
  return <Suspense fallback={<main className="auth-screen"><p className="auth-intro">Memeriksa sesi…</p></main>}><RouteByRole /></Suspense>;
}

async function RouteByRole() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.mustChangePassword) redirect("/change-password");
  if (session.user.role === "PLATFORM_ADMIN") redirect("/platform");
  if (session.user.role === "ORG_ADMIN") redirect("/admin");
  redirect("/mobile-only");
  return null;
}
