// packages/server-client/src/api/news/news.validator.ts
import { z } from 'zod';

export const GetNewsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(6).optional(),
  type: z.enum(['article', 'video', 'event', 'announcement']).optional(),
});