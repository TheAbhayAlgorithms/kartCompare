-- KartCompare PostgreSQL Initial Migration
-- Safe, idempotent creation for PostgreSQL production deployments

CREATE TABLE IF NOT EXISTS "SearchCache" (
  "id" TEXT NOT NULL,
  "normalizedQuery" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "payloadJson" TEXT NOT NULL,
  "checkedAt" TIMESTAMP(3) NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SearchCache_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "SearchCache_normalizedQuery_sourceId_key"
  ON "SearchCache"("normalizedQuery", "sourceId");
CREATE INDEX IF NOT EXISTS "SearchCache_expiresAt_idx"
  ON "SearchCache"("expiresAt");

CREATE TABLE IF NOT EXISTS "Offer" (
  "id" TEXT NOT NULL,
  "sourceId" TEXT NOT NULL,
  "storeName" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "brand" TEXT,
  "model" TEXT,
  "variant" TEXT,
  "gtin" TEXT,
  "priceINR" INTEGER NOT NULL,
  "mrpINR" INTEGER,
  "deliveryFeeINR" INTEGER,
  "inStock" BOOLEAN,
  "url" TEXT,
  "imageUrl" TEXT,
  "checkedAt" TIMESTAMP(3) NOT NULL,
  "hidden" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Offer_sourceId_idx" ON "Offer"("sourceId");
CREATE INDEX IF NOT EXISTS "Offer_storeName_idx" ON "Offer"("storeName");
CREATE INDEX IF NOT EXISTS "Offer_checkedAt_idx" ON "Offer"("checkedAt");

CREATE TABLE IF NOT EXISTS "ClickEvent" (
  "id" TEXT NOT NULL,
  "offerId" TEXT NOT NULL,
  "storeName" TEXT NOT NULL,
  "clickedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ClickEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ClickEvent_offerId_idx" ON "ClickEvent"("offerId");
CREATE INDEX IF NOT EXISTS "ClickEvent_clickedAt_idx" ON "ClickEvent"("clickedAt");

CREATE TABLE IF NOT EXISTS "PriceReport" (
  "id" TEXT NOT NULL,
  "offerId" TEXT NOT NULL,
  "storeName" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "note" TEXT,
  "status" TEXT NOT NULL DEFAULT 'open',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PriceReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "PriceReport_status_idx" ON "PriceReport"("status");
CREATE INDEX IF NOT EXISTS "PriceReport_createdAt_idx" ON "PriceReport"("createdAt");
