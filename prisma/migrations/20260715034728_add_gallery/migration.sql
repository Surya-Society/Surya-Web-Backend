-- CreateEnum
CREATE TYPE "GallerySection" AS ENUM ('HOMEPAGE_CAROUSEL', 'ABOUT_TEAM', 'ABOUT_VIDEO', 'PRICING_IMAGES', 'EVENTS_VIDEOS', 'CONTACT_MAP');

-- CreateEnum
CREATE TYPE "GalleryItemType" AS ENUM ('IMAGE', 'VIDEO');

-- CreateTable
CREATE TABLE "gallery_items" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "thumbnail" TEXT,
    "type" "GalleryItemType" NOT NULL DEFAULT 'IMAGE',
    "section" "GallerySection" NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by" TEXT,

    CONSTRAINT "gallery_items_pkey" PRIMARY KEY ("id")
);
