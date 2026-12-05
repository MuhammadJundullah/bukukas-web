This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Akun BukuKas

- Tidak ada halaman pendaftaran; endpoint sign-up Better Auth juga dinonaktifkan.
- Salin `BETTER_AUTH_URL` dan `BETTER_AUTH_SECRET` dari `.env.example` ke `.env` lokal. Buat secret unik dengan `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Jangan gunakan secret development saat deploy.
- Setelah database tersedia, jalankan `npm run db:migrate`, lalu `npm run db:seed-admin` satu kali.
- Masuk ke platform dengan username `admin` dan kata sandi sementara `admin`. Kata sandi baru minimal 12 karakter wajib dibuat sebelum membuka dashboard.
- Admin platform membuat organisasi dan akun admin pertama tiap organisasi. Admin organisasi melihat transaksi organisasinya dan membuat akun pencatat melalui **Kelola akun**.
- Pencatat hanya memakai aplikasi mobile. API mobile ada di [docs/mobile-api.md](docs/mobile-api.md); transaksi dibatasi ke pemilik dan organisasinya, dan edit ditolak setelah lima menit.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
