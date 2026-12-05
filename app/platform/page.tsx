import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth";
import { db } from "../../lib/db";
import { createOrganization } from "./actions";
import LogoutButton from "../logout-button";

export const metadata = { title: "Platform admin — BukuKas" };

export default function PlatformPage({ searchParams }: PageProps<"/platform">) {
  return <Suspense fallback={<main className="manage-screen" />}><PlatformContent searchParams={searchParams} /></Suspense>;
}

async function PlatformContent({ searchParams }: Pick<PageProps<"/platform">, "searchParams">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "PLATFORM_ADMIN") redirect("/");
  const params = await searchParams;
  const organizations = await db.organization.findMany({
    include: { _count: { select: { users: true, transactions: true } } },
    orderBy: { createdAt: "desc" },
  });
  const errorParam = params.error;
  const error = Array.isArray(errorParam) ? errorParam[0] : errorParam;
  const message = error === "details" ? "Lengkapi nama organisasi, admin, dan username dengan benar." : error === "password" ? "Kata sandi sementara admin harus memiliki 12–128 karakter." : error === "exists" ? "Slug organisasi atau username sudah digunakan." : null;
  const createdParam = params.created;
  const created = Array.isArray(createdParam) ? createdParam[0] : createdParam;

  return <main className="manage-screen">
    <header className="manage-header"><Link className="brand" href="/platform"><span className="brand-mark">b<span>.</span></span><span>BukuKas<small>PLATFORM ADMIN</small></span></Link><LogoutButton/></header>
    <div className="manage-content"><div className="auth-eyebrow">ADMINISTRASI PLATFORM</div><h1>Organisasi</h1><p className="auth-intro">Setiap organisasi mendapatkan dashboard admin dan akun pencatat yang terpisah.</p>
      <section className="manage-card"><h2>Buat organisasi</h2><p>Buat organisasi beserta akun admin pertamanya.</p><form className="auth-form manage-form" action={createOrganization}>
        <label>Nama organisasi<input name="organizationName" required maxLength={120} placeholder="Contoh: Koperasi Sejahtera"/></label>
        <label>Nama admin organisasi<input name="adminName" required maxLength={100} placeholder="Nama lengkap admin"/></label>
        <label>Username admin<input name="username" required minLength={3} maxLength={30} pattern="[a-zA-Z0-9_.]+" placeholder="contoh: koperasi_admin" autoCapitalize="none"/></label>
        <label>Kata sandi sementara<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" placeholder="Minimal 12 karakter"/></label>
        {message && <div className="auth-error" role="alert">{message}</div>}
        {created && <div className="success-message" role="status">Organisasi {created} berhasil dibuat. Admin wajib mengganti kata sandi saat login pertama.</div>}
        <button className="primary-button auth-submit">Buat organisasi</button>
      </form></section>
      <section className="manage-card account-list"><div className="section-heading"><div><h2>Organisasi terdaftar</h2><p>{organizations.length} organisasi</p></div></div>
        {organizations.length ? <div className="account-rows">{organizations.map(organization => <div className="organization-row" key={organization.id}><div><strong>{organization.name}</strong><small>{organization.slug}</small></div><span>{organization._count.users} akun</span><span>{organization._count.transactions} transaksi</span></div>)}</div> : <p className="empty-accounts">Belum ada organisasi.</p>}
      </section>
    </div>
  </main>;
}
