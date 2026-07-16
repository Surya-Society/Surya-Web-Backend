// packages/server-admin/src/api/news/news.validator.ts
import { z } from 'zod';

export const NewsTypeSchema = z.enum(['ARTICLE', 'VIDEO', 'EVENT', 'ANNOUNCEMENT']);

export const CreateNewsSchema = z.object({
  title: z.string().min(3, 'Le titre doit contenir au moins 3 caractères'),
  content: z.string().min(10, 'Le contenu doit contenir au moins 10 caractères'),
  image: z.string().url('URL de l\'image invalide').optional().nullable(),
  videoUrl: z.string().url('URL de la vidéo invalide').optional().nullable(),
  type: NewsTypeSchema.default('ARTICLE'),
  publishedAt: z.string().datetime().optional().nullable(),
});

export const UpdateNewsSchema = CreateNewsSchema.partial();

export const GetNewsQuerySchema = z.object({
  type: z.enum(['article', 'video', 'event', 'announcement']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});