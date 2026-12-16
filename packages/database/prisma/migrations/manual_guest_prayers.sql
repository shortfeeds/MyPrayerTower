-- Safe additive migration for Guest Prayer Wall support (no drops, no data loss)

ALTER TABLE "public"."PrayerRequest"
  ALTER COLUMN "userId" DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS "authorName" TEXT,
  ADD COLUMN IF NOT EXISTS "authorCountry" TEXT,
  ADD COLUMN IF NOT EXISTS "guestId" TEXT,
  ADD COLUMN IF NOT EXISTS "ipHash" TEXT,
  ADD COLUMN IF NOT EXISTS "spamScore" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS "PrayerRequest_guestId_idx" ON "public"."PrayerRequest"("guestId");
CREATE INDEX IF NOT EXISTS "PrayerRequest_ipHash_idx" ON "public"."PrayerRequest"("ipHash");

ALTER TABLE "public"."PrayerAction"
  ALTER COLUMN "userId" DROP NOT NULL,
  ADD COLUMN IF NOT EXISTS "guestId" TEXT;

CREATE INDEX IF NOT EXISTS "PrayerAction_guestId_idx" ON "public"."PrayerAction"("guestId");
CREATE UNIQUE INDEX IF NOT EXISTS "PrayerAction_prayerRequestId_guestId_key"
  ON "public"."PrayerAction"("prayerRequestId", "guestId");

ALTER TABLE "public"."Report"
  ADD COLUMN IF NOT EXISTS "reporterGuestId" TEXT;
