-- AlterTable
ALTER TABLE "cash_transactions" ADD COLUMN     "organization_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "fund_sources" ADD COLUMN     "organization_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "organization_id" TEXT,
ADD COLUMN     "parent_admin_id" TEXT,
ALTER COLUMN "role" SET DEFAULT 'TRANSACTOR';

-- Preserve the existing bootstrap account as the platform administrator.
UPDATE "user" SET "role" = 'PLATFORM_ADMIN' WHERE "username" = 'admin' AND "role" = 'admin';

-- CreateTable
CREATE TABLE "organizations" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "organizations_slug_key" ON "organizations"("slug");

-- CreateIndex
CREATE INDEX "organizations_name_idx" ON "organizations"("name");

-- CreateIndex
CREATE INDEX "cash_transactions_organization_date_idx" ON "cash_transactions"("organization_id", "date" DESC);

-- CreateIndex
CREATE INDEX "cash_transactions_organization_owner_created_idx" ON "cash_transactions"("organization_id", "owner_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "fund_sources_organization_active_name_idx" ON "fund_sources"("organization_id", "is_active", "name");

-- CreateIndex
CREATE INDEX "user_organization_role_parent_idx" ON "user"("organization_id", "role", "parent_admin_id");

-- AddForeignKey
ALTER TABLE "fund_sources" ADD CONSTRAINT "fund_sources_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_transactions" ADD CONSTRAINT "cash_transactions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user" ADD CONSTRAINT "user_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user" ADD CONSTRAINT "user_parent_admin_id_fkey" FOREIGN KEY ("parent_admin_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
