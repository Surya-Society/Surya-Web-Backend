import { z } from 'zod';

export const CreateCommentSchema = z.object({
  author: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100),
  email: z.string().email('Email invalide'),
  content: z.string().min(10, 'Le commentaire doit contenir au moins 10 caractères').max(1000),
  rating: z.number().int().min(1).max(10).optional().nullable(),
  eventId: z.string().uuid('ID d\'événement invalide').optional().nullable(),
});

export const UpdateCommentSchema = z.object({
  content: z.string().min(10, 'Le commentaire doit contenir au moins 10 caractères').max(1000).optional(),
  rating: z.number().int().min(1).max(10).optional().nullable(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

export const GetCommentsQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'all']).default('all'),
  eventId: z.string().uuid('ID d\'événement invalide').optional().nullable(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const BulkActionSchema = z.object({
  ids: z.array(z.string().uuid('ID invalide')).min(1, 'Au moins un ID est requis'),
  action: z.enum(['approve', 'reject', 'delete']),
});