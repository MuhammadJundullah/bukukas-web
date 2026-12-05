"use client";

import { useRouter } from "next/navigation";
import { authClient } from "../lib/auth-client";

export default function LogoutButton() {
  const router = useRouter();
  return <button className="back-link signout-link" onClick={async () => { await authClient.signOut(); router.replace("/login"); router.refresh(); }}>Keluar dari akun</button>;
}
