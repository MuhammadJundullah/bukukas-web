import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { createAccount } from "./actions";

export const metadata = { title: "Akun pencatat — BukuKas" };

export default function ManageUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return <Suspense fallback={<main className="manage-screen" />}><ManageUsersContent searchParams={searchParams} /></Suspense>;
}

async function ManageUsersContent({ searchParams }: Pick<PageProps<"/admin/users">, "searchParams">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "ORG_ADMIN" || !session.user.organizationId) redirect("/");
  const params = await searchParams;
  const accounts = await db.user.findMany({
    where: { role: "TRANSACTOR", organizationId: session.user.organizationId, parentAdminId: session.user.id },
    select: { id: true, username: true, name: true, createdAt: true, mustChangePassword: true },
    orderBy: { createdAt: "desc" },
  });
  const errorParam = params.error;
  const error = Array.isArray(errorParam) ? errorParam[0] : errorParam;
  const errorMessage = error === "details" ? "Periksa nama dan username (3–30 karakter: huruf, angka, titik, garis bawah)." : error === "password" ? "Kata sandi sementara harus memiliki 12–128 karakter." : error === "exists" ? "Username sudah terpakai atau akun tidak dapat dibuat." : null;
  const createdParam = params.created;
  const created = Array.isArray(createdParam) ? createdParam[0] : createdParam;

  return <main className="manage-screen"><header className="manage-header"><Link className="brand" href="/admin"><span className="brand-mark">b<span>.</span></span><span>BukuKas<small>KEUANGAN BERSAMA</small></span></Link><Link className="back-link" href="/admin">← Kembali ke dashboard</Link></header><div className="manage-content"><div className="auth-eyebrow">ADMINISTRASI ORGANISASI</div><h1>Akun pencatat</h1><p className="auth-intro">Buat akun untuk pencatat transaksi di organisasi Anda. Akun ini digunakan di aplikasi mobile.</p><section className="manage-card"><h2>Buat akun pencatat</h2><p>Bagikan username dan kata sandi sementara kepada pemilik akun.</p><form className="auth-form manage-form" action={createAccount}><label>Nama pemilik akun<input name="name" required maxLength={100} placeholder="Nama lengkap"/></label><label>Username<input name="username" required minLength={3} maxLength={30} pattern="[a-zA-Z0-9_.]+" placeholder="contoh: sayid_01" autoCapitalize="none"/></label><label>Kata sandi sementara<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" placeholder="Minimal 12 karakter"/></label>{errorMessage && <div className="auth-error" role="alert">{errorMessage}</div>}{created && <div className="success-message" role="status">Akun @{created} berhasil dibuat dan harus mengganti kata sandi saat login pertama.</div>}<button className="primary-button auth-submit">Buat akun</button></form></section><section className="manage-card account-list"><div className="section-heading"><div><h2>Akun pencatat Anda</h2><p>{accounts.length} akun terdaftar</p></div></div>{accounts.length ? <div className="account-rows">{accounts.map(account => <div className="account-row" key={account.id}><span className="avatar">{account.username[0]?.toUpperCase()}</span><div><strong>{account.name}</strong><small>@{account.username}</small></div><span className={`account-status ${account.mustChangePassword ? "pending" : "active-status"}`}>{account.mustChangePassword ? "Kata sandi sementara" : "Aktif"}</span></div>)}</div> : <p className="empty-accounts">Belum ada akun pencatat.</p>}</section></div></main>;
}
