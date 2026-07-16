-- CreateTable
CREATE TABLE "contact_settings" (
    "id" TEXT NOT NULL,
    "phones" JSONB NOT NULL DEFAULT '[]',
    "emails" JSONB NOT NULL DEFAULT '[]',
    "socialNetworks" JSONB NOT NULL DEFAULT '[]',
    "address" TEXT,
    "hours" TEXT,
    "hours_weekend" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" TEXT,

    CONSTRAINT "contact_settings_pkey" PRIMARY KEY ("id")
);
