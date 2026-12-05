-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('INCOME', 'EXPENSE');

-- CreateTable
CREATE TABLE "fund_sources" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(500),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "fund_sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cash_transactions" (
    "id" TEXT NOT NULL,
    "fund_source_id" TEXT NOT NULL,
    "type" "TransactionType" NOT NULL,
    "date" DATE NOT NULL,
    "purpose" VARCHAR(300) NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "receipt_url" VARCHAR(2048),
    "notes" VARCHAR(1000),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cash_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "fund_sources_name_key" ON "fund_sources"("name");

-- CreateIndex
CREATE INDEX "fund_sources_active_name_idx" ON "fund_sources"("is_active", "name");

-- CreateIndex
CREATE INDEX "cash_transactions_date_created_idx" ON "cash_transactions"("date" DESC, "created_at" DESC);

-- CreateIndex
CREATE INDEX "cash_transactions_type_date_idx" ON "cash_transactions"("type", "date" DESC);

-- CreateIndex
CREATE INDEX "cash_transactions_fund_date_idx" ON "cash_transactions"("fund_source_id", "date" DESC);

-- CreateIndex
CREATE INDEX "cash_transactions_created_at_idx" ON "cash_transactions"("created_at" DESC);

-- AddForeignKey
ALTER TABLE "cash_transactions" ADD CONSTRAINT "cash_transactions_fund_source_id_fkey" FOREIGN KEY ("fund_source_id") REFERENCES "fund_sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
