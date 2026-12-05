import Link from "next/link";

export const metadata = { title: "Akun aplikasi mobile — BukuKas" };

export default function MobileOnlyPage() {
  return <main className="auth-screen"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">b<span>.</span></span><span>BukuKas<small>KEUANGAN BERSAMA</small></span></Link><div className="auth-eyebrow">AKUN PENCATAT</div><h1>Buka BukuKas di aplikasi mobile</h1><p className="auth-intro">Akun ini digunakan untuk mencatat transaksi melalui aplikasi mobile. Dashboard web hanya tersedia untuk admin organisasi.</p><div className="auth-note"><span>✳</span> Gunakan username dan kata sandi yang diberikan admin organisasi.</div><Link className="back-link mobile-login-link" href="/login">Kembali ke halaman masuk</Link></section></main>;
}
