import "dotenv/config";
import { provisionAccount } from "../lib/accounts";
import { db } from "../lib/db";

async function main() {
  const existing = await db.user.findUnique({ where: { username: "admin" } });
  if (existing) throw new Error("Username admin sudah ada; seed tidak mengubah akun yang ada.");

  await provisionAccount({ username: "admin", name: "Administrator", password: "admin", role: "PLATFORM_ADMIN" });

  console.log("Akun awal dibuat: username admin, kata sandi sementara admin.");
  console.log("Setelah masuk, buat kata sandi baru minimal 12 karakter.");
}

main().finally(async () => { await db.$disconnect(); });
