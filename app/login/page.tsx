import LoginForm from "./login-form";
import Link from "next/link";

export const metadata = { title: "Masuk — BukuKas" };

export default function LoginPage() {
  return <main className="auth-screen"><section className="auth-card"><Link className="brand auth-brand" href="/"><span className="brand-mark">b<span>.</span></span><span>BukuKas<small>KEUANGAN BERSAMA</small></span></Link><div className="auth-eyebrow">SELAMAT DATANG KEMBALI</div><h1>Masuk ke akun Anda</h1><p className="auth-intro">Catat dan pantau kas dengan lebih tenang.</p><LoginForm/><div className="auth-note"><span>✳</span> Akun diberikan langsung oleh administrator.</div></section><footer className="auth-footer">BUKUKAS <span>✳</span> KEUANGAN LEBIH TERATUR</footer></main>;
}
