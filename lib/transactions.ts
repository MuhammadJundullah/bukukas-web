export type MobileTransactionInput = {
  type: "INCOME" | "EXPENSE";
  date: Date;
  purpose: string;
  amount: number;
  source: string;
  receiptUrl?: string | null;
  notes?: string | null;
};

export type MobileTransactionPatch = Partial<MobileTransactionInput>;

export function transactionTypeLabel(type: string) {
  return type === "INCOME" ? "Pemasukan" : "Pengeluaran";
}

export function parseTransactionInput(value: unknown, partial = false): MobileTransactionPatch {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Body harus berupa JSON object.");
  const body = value as Record<string, unknown>;
  const result: MobileTransactionPatch = {};

  if (!partial || "type" in body) {
    if (body.type !== "INCOME" && body.type !== "EXPENSE") throw new Error("type harus INCOME atau EXPENSE.");
    result.type = body.type;
  }
  if (!partial || "date" in body) {
    if (typeof body.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) throw new Error("date harus berformat YYYY-MM-DD.");
    const date = new Date(`${body.date}T00:00:00.000Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== body.date) throw new Error("Tanggal tidak valid.");
    result.date = date;
  }
  if (!partial || "purpose" in body) {
    if (typeof body.purpose !== "string" || !body.purpose.trim() || body.purpose.trim().length > 300) throw new Error("purpose wajib diisi (maksimal 300 karakter).");
    result.purpose = body.purpose.trim();
  }
  if (!partial || "amount" in body) {
    const amountText = typeof body.amount === "number" ? String(body.amount) : body.amount;
    if (typeof amountText !== "string" || !/^\d{1,12}(?:\.\d{1,2})?$/.test(amountText)) throw new Error("amount harus angka positif dengan maksimal 2 desimal.");
    const amount = Number(amountText);
    if (!Number.isFinite(amount) || amount <= 0) throw new Error("amount harus lebih besar dari 0.");
    result.amount = amount;
  }
  if (!partial || "source" in body) {
    if (typeof body.source !== "string" || !body.source.trim() || body.source.trim().length > 100) throw new Error("source wajib diisi (maksimal 100 karakter).");
    result.source = body.source.trim();
  }
  if ("receiptUrl" in body) {
    if (body.receiptUrl === null) result.receiptUrl = null;
    else if (typeof body.receiptUrl === "string" && body.receiptUrl.length <= 2048) {
      try {
        const url = new URL(body.receiptUrl);
        if (url.protocol !== "https:") throw new Error();
        result.receiptUrl = url.toString();
      } catch { throw new Error("receiptUrl harus URL HTTPS yang valid."); }
    } else throw new Error("receiptUrl harus URL HTTPS atau null.");
  }
  if ("notes" in body) {
    if (body.notes === null) result.notes = null;
    else if (typeof body.notes === "string" && body.notes.length <= 1000) result.notes = body.notes.trim();
    else throw new Error("notes maksimal 1000 karakter atau null.");
  }

  if (partial && Object.keys(result).length === 0) throw new Error("Tidak ada perubahan untuk disimpan.");
  return result;
}

export function serializeTransaction<T extends {
  id: string; type: string; date: Date; purpose: string; amount: { toString(): string }; receiptUrl: string | null;
  notes: string | null; createdAt: Date; updatedAt: Date; fundSource: { name: string };
}>(transaction: T) {
  return {
    id: transaction.id,
    type: transaction.type,
    date: transaction.date.toISOString().slice(0, 10),
    purpose: transaction.purpose,
    amount: transaction.amount.toString(),
    source: transaction.fundSource.name,
    receiptUrl: transaction.receiptUrl,
    notes: transaction.notes,
    createdAt: transaction.createdAt.toISOString(),
    updatedAt: transaction.updatedAt.toISOString(),
    canEditUntil: new Date(transaction.createdAt.getTime() + 5 * 60 * 1000).toISOString(),
  };
}
