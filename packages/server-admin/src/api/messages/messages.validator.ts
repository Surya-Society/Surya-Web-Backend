import { z } from 'zod';

export const GetMessagesQuerySchema = z.object({
  status: z.enum(['PENDING', 'READ', 'REPLIED', 'ARCHIVED', 'all']).default('all'),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const UpdateMessageSchema = z.object({
  status: z.enum(['PENDING', 'READ', 'REPLIED', 'ARCHIVED']).optional(),
  reply: z.string().min(1, 'La réponse est requise').max(2000).optional(),
});