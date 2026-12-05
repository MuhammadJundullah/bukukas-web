import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "../../lib/auth";
import { changePassword } from "./actions";

export const metadata = { title: "Ganti kata sandi — BukuKas" };

export default function ChangePasswordPage({ searchParams }: PageProps<"/change-password">) {
  return <Suspense fallback={<main className="auth-screen" />}><ChangePasswordContent searchParams={searchParams} /></Suspense>;
}

async function ChangePasswordContent({ searchParams }: Pick<PageProps<"/change-password">, "searchParams">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role === "TRANSACTOR") redirect("/mobile-only");
  const { error: errorParam } = await searchParams;
  const error = Array.isArray(errorParam) ? errorParam[0] : errorParam;
  const errors: Record<string, string> = {
    length: "Kata sandi baru harus memiliki minimal 12 karakter.",
    mismatch: "Konfirmasi kata sandi belum sama.",
    invalid: "Kata sandi saat ini tidak benar.",
  };
  return <main className="auth-screen"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">b<span>.</span></span><span>BukuKas<small>KEUANGAN BERSAMA</small></span></Link><div className="auth-eyebrow">LANGKAH KEAMANAN</div><h1>Buat kata sandi baru</h1><p className="auth-intro">Untuk menjaga akun tetap aman, ubah kata sandi sementara sebelum melanjutkan.</p><form className="auth-form" action={changePassword}><label>Kata sandi saat ini<input name="currentPassword" type="password" autoComplete="current-password" required/></label><label>Kata sandi baru<input name="newPassword" type="password" autoComplete="new-password" minLength={12} required/><small className="field-hint">Gunakan minimal 12 karakter.</small></label><label>Ulangi kata sandi baru<input name="confirmation" type="password" autoComplete="new-password" minLength={12} required/></label>{error && errors[error] && <div className="auth-error" role="alert">{errors[error]}</div>}<button className="primary-button auth-submit">Simpan kata sandi baru</button></form></section></main>;
}
