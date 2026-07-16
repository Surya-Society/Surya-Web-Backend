// packages/server-admin/src/api/gallery/gallery.validator.ts
import { z } from 'zod';

export const GallerySectionSchema = z.enum([
  'HOMEPAGE_CAROUSEL',
  'ABOUT_TEAM',
  'ABOUT_VIDEO',
  'PRICING_IMAGES',
  'EVENTS_VIDEOS',
  'CONTACT_MAP',
]);

export const GalleryItemTypeSchema = z.enum(['IMAGE', 'VIDEO']);

export const CreateGalleryItemSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  description: z.string().optional(),
  url: z.string().url('URL invalide'),
  thumbnail: z.string().url('URL de thumbnail invalide').optional(),
  type: GalleryItemTypeSchema,
  section: GallerySectionSchema,
  order: z.number().int().min(0).optional(),
  metadata: z.record(z.any()).optional(),
});

export const UpdateGalleryItemSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  url: z.string().url('URL invalide').optional(),
  thumbnail: z.string().url('URL de thumbnail invalide').optional(),
  type: GalleryItemTypeSchema.optional(),
  section: GallerySectionSchema.optional(),
  order: z.number().int().min(0).optional(),
  metadata: z.record(z.any()).optional(),
});

export const GetGalleryItemsSchema = z.object({
  section: GallerySectionSchema.optional(),
  type: GalleryItemTypeSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).optional().default(100),
  offset: z.coerce.number().int().min(0).optional().default(0),
  search: z.string().optional(),
});

export const ReorderGalleryItemsSchema = z.object({
  itemIds: z.array(z.string().uuid()).min(1, 'Au moins un ID est requis'),
});