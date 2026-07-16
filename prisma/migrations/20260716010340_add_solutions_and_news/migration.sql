-- CreateEnum
CREATE TYPE "SolutionType" AS ENUM ('DESKTOP', 'MOBILE', 'WEB', 'API');

-- CreateEnum
CREATE TYPE "SolutionStatus" AS ENUM ('AVAILABLE', 'COMING_SOON', 'BETA', 'DEPRECATED');

-- CreateTable
CREATE TABLE "solutions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "demo_video" TEXT,
    "type" "SolutionType" NOT NULL DEFAULT 'DESKTOP',
    "status" "SolutionStatus" NOT NULL DEFAULT 'COMING_SOON',
    "availability_date" TIMESTAMP(3),
    "features" JSONB NOT NULL,
    "screenshots" JSONB NOT NULL,
    "gradient_from" TEXT NOT NULL DEFAULT '#2563EB',
    "gradient_to" TEXT NOT NULL DEFAULT '#7C3AED',
    "icon_gradient_from" TEXT NOT NULL DEFAULT '#2563EB',
    "icon_gradient_to" TEXT NOT NULL DEFAULT '#7C3AED',
    "badge" TEXT NOT NULL DEFAULT 'Populaire',
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,
    "updated_by" TEXT,

    CONSTRAINT "solutions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "solutions_name_key" ON "solutions"("name");
