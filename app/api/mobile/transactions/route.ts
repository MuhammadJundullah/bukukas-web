import { db } from "../../../../lib/db";
import { badRequest, getTransactor } from "../../../../lib/mobile-api";
import { parseTransactionInput, serializeTransaction, type MobileTransactionInput } from "../../../../lib/transactions";

export async function GET(request: Request) {
  const access = await getTransactor(request);
  if ("response" in access) return access.response;
  const url = new URL(request.url);
  const rawLimit = Number(url.searchParams.get("limit") ?? 50);
  const rawPage = Number(url.searchParams.get("page") ?? 1);
  const limit = Number.isInteger(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50;
  const page = Number.isInteger(rawPage) ? Math.min(Math.max(rawPage, 1), 100) : 1;
  const type = url.searchParams.get("type");
  if (type && type !== "INCOME" && type !== "EXPENSE") return badRequest("type harus INCOME atau EXPENSE.");
  const typeFilter: "INCOME" | "EXPENSE" | undefined = type === "INCOME" || type === "EXPENSE" ? type : undefined;

  const [transactions, total] = await Promise.all([
    db.cashTransaction.findMany({
      where: { ownerId: access.user.id, organizationId: access.user.organizationId, ...(typeFilter ? { type: typeFilter } : {}) },
      include: { fundSource: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
    }),
    db.cashTransaction.count({ where: { ownerId: access.user.id, organizationId: access.user.organizationId, ...(typeFilter ? { type: typeFilter } : {}) } }),
  ]);
  return Response.json({ data: transactions.map(serializeTransaction), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function POST(request: Request) {
  const access = await getTransactor(request);
  if ("response" in access) return access.response;
  let input: MobileTransactionInput;
  try { input = parseTransactionInput(await request.json()) as MobileTransactionInput; }
  catch (error) { return badRequest(error instanceof Error ? error.message : "Data transaksi tidak valid."); }

  const fundSource = await db.fundSource.upsert({
    where: { ownerId_name: { ownerId: access.user.id, name: input.source } },
    update: { isActive: true },
    create: { ownerId: access.user.id, organizationId: access.user.organizationId, name: input.source },
  });
  const transaction = await db.cashTransaction.create({
    data: {
      ownerId: access.user.id,
      organizationId: access.user.organizationId,
      fundSourceId: fundSource.id,
      type: input.type,
      date: input.date,
      purpose: input.purpose,
      amount: input.amount,
      receiptUrl: input.receiptUrl ?? null,
      notes: input.notes ?? null,
    },
    include: { fundSource: { select: { name: true } } },
  });
  return Response.json({ data: serializeTransaction(transaction) }, { status: 201 });
}
