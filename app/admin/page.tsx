import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth";
import { db } from "../../lib/db";
import LogoutButton from "../logout-button";
import { transactionTypeLabel } from "../../lib/transactions";

export const metadata = { title: "Dashboard organisasi — BukuKas" };
const money = (value: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export default function OrganizationDashboard() {
  return <Suspense fallback={<main className="manage-screen" />}><OrganizationContent /></Suspense>;
}

async function OrganizationContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "ORG_ADMIN" || !session.user.organizationId) redirect("/");
  const organizationId = session.user.organizationId;
  const [organization, accounts, transactions, income, expense] = await Promise.all([
    db.organization.findUnique({ where: { id: organizationId }, select: { name: true } }),
    db.user.count({ where: { organizationId, role: "TRANSACTOR" } }),
    db.cashTransaction.findMany({
      where: { organizationId },
      include: { owner: { select: { name: true, username: true } }, fundSource: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    db.cashTransaction.aggregate({ where: { organizationId, type: "INCOME" }, _sum: { amount: true } }),
    db.cashTransaction.aggregate({ where: { organizationId, type: "EXPENSE" }, _sum: { amount: true } }),
  ]);
  if (!organization) redirect("/");

  return <main className="manage-screen"><header className="manage-header"><Link className="brand" href="/admin"><span className="brand-mark">b<span>.</span></span><span>BukuKas<small>DASHBOARD ORGANISASI</small></span></Link><div className="admin-header-actions"><Link className="back-link" href="/admin/users">Kelola akun pencatat</Link><LogoutButton/></div></header><div className="admin-content"><div className="auth-eyebrow">ORGANISASI</div><h1>{organization.name}</h1><p className="auth-intro">Pantau aktivitas dan transaksi pencatat di organisasi Anda.</p>
    <section className="monitor-stats"><article><span>AKUN PENCATAT</span><strong>{accounts}</strong></article><article><span>TOTAL PEMASUKAN</span><strong>{money(Number(income._sum.amount ?? 0))}</strong></article><article><span>TOTAL PENGELUARAN</span><strong>{money(Number(expense._sum.amount ?? 0))}</strong></article></section>
    <section className="manage-card account-list"><div className="section-heading"><div><h2>Transaksi terbaru</h2><p>{transactions.length} transaksi terbaru · menampilkan maksimal 100</p></div></div><div className="table-wrap"><table><thead><tr><th>TRANSAKSI</th><th>PENCATAT</th><th>SUMBER DANA</th><th>WAKTU DIBUAT</th><th>BUKTI</th><th className="amount-heading">NOMINAL</th></tr></thead><tbody>{transactions.map(transaction => <tr key={transaction.id}><td><div className="transaction-cell"><span className={`transaction-icon ${transaction.type === "INCOME" ? "income-icon" : "expense-icon"}`}>{transaction.type === "INCOME" ? "↙" : "↗"}</span><div><strong>{transaction.purpose}</strong><small>{transactionTypeLabel(transaction.type)}</small></div></div></td><td><strong>{transaction.owner.name}</strong><small className="table-secondary">@{transaction.owner.username}</small></td><td>{transaction.fundSource.name}</td><td>{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(transaction.createdAt)}</td><td>{transaction.receiptUrl ? <a className="receipt-link" href={transaction.receiptUrl} target="_blank" rel="noreferrer">Lihat bukti</a> : <span className="no-receipt">—</span>}</td><td className={`amount-cell ${transaction.type === "INCOME" ? "income-amount" : "expense-amount"}`}>{transaction.type === "INCOME" ? "+" : "−"} {money(Number(transaction.amount))}</td></tr>)}</tbody></table>{transactions.length === 0 && <div className="empty-state">Belum ada transaksi dari akun pencatat.</div>}</div></section>
  </div></main>;
}
