<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Commands
- `npm run dev` — jalankan server lokal
- `npm run build` — build production (wajib lolos sebelum selesai)
- `npm run lint` — cek ESLint & type errors
- `npx prisma generate` — generate Prisma client setelah ubah `schema.prisma`

## Architecture & Conventions
- Gunakan App Router (`src/app`), utamakan Server Components; pakai `"use client"` hanya jika butuh state/event browser.
- Query database terpusat di `src/lib/` atau Server Actions, jangan panggil `prisma` langsung di Client Component.
- Semua query data user wajib menyertakan filter `ownerId` agar tenant terisolasi.

## Restrictions
- Jangan edit file migrasi lama di `prisma/migrations/` secara manual.
- Jangan commit atau ubah `.env`.
- Jangan install library baru tanpa alasan jelas.

## instruksi khusus
- gunakan icons dari Heroicons

<!-- END:nextjs-agent-rules -->
