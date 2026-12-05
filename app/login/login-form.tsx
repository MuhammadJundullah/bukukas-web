"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signIn.username({ username, password });
      if (result.error) {
        setError("Username atau kata sandi tidak cocok.");
        setBusy(false);
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung. Periksa koneksi lalu coba lagi.");
      setBusy(false);
    }
  }

  return <form className="auth-form" onSubmit={submit}>
    <label>Username<input autoComplete="username" required value={username} onChange={event => setUsername(event.target.value)} placeholder="Masukkan username"/></label>
    <label>Kata sandi<input autoComplete="current-password" type="password" required value={password} onChange={event => setPassword(event.target.value)} placeholder="Masukkan kata sandi"/></label>
    {error && <div className="auth-error" role="alert">{error}</div>}
    <button className="primary-button auth-submit" disabled={busy}>{busy ? "Memeriksa…" : "Masuk ke BukuKas"}</button>
  </form>;
}
