import { db } from "../../../../../lib/db";
import { badRequest, getTransactor } from "../../../../../lib/mobile-api";
import { parseTransactionInput, serializeTransaction } from "../../../../../lib/transactions";

const EDIT_WINDOW_MS = 5 * 60 * 1000;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const access = await getTransactor(request);
  if ("response" in access) return access.response;
  const { id } = await params;
  let input;
  try { input = parseTransactionInput(await request.json(), true); }
  catch (error) { return badRequest(error instanceof Error ? error.message : "Data transaksi tidak valid."); }

  const cutoff = new Date(Date.now() - EDIT_WINDOW_MS);
  try {
    const transaction = await db.$transaction(async tx => {
      const current = await tx.cashTransaction.findFirst({
        where: { id, ownerId: access.user.id, organizationId: access.user.organizationId },
        select: { id: true, createdAt: true, fundSourceId: true },
      });
      if (!current) throw new Error("NOT_FOUND");
      if (Date.now() - current.createdAt.getTime() >= EDIT_WINDOW_MS) throw new Error("EDIT_WINDOW_EXPIRED");

      const { source, ...changes } = input;
      let fundSourceId = current.fundSourceId;
      if (source) {
        const fund = await tx.fundSource.upsert({
          where: { ownerId_name: { ownerId: access.user.id, name: source } },
          update: { isActive: true },
          create: { ownerId: access.user.id, organizationId: access.user.organizationId, name: source },
        });
        fundSourceId = fund.id;
      }
      const updateResult = await tx.cashTransaction.updateMany({
        where: { id, ownerId: access.user.id, organizationId: access.user.organizationId, createdAt: { gt: cutoff } },
        data: { ...changes, fundSourceId },
      });
      if (updateResult.count !== 1) throw new Error("EDIT_WINDOW_EXPIRED");
      return tx.cashTransaction.findUniqueOrThrow({ where: { id }, include: { fundSource: { select: { name: true } } } });
    });
    return Response.json({ data: serializeTransaction(transaction) });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") return Response.json({ error: "NOT_FOUND", message: "Transaksi tidak ditemukan." }, { status: 404 });
    if (error instanceof Error && error.message === "EDIT_WINDOW_EXPIRED") return Response.json({ error: "EDIT_WINDOW_EXPIRED", message: "Transaksi hanya dapat diedit selama 5 menit setelah dibuat." }, { status: 409 });
    throw error;
  }
}
