import { z } from 'zod';

export const CreateCommentSchema = z.object({
  author: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne doit pas dépasser 100 caractères'),
  email: z.string()
    .email('Email invalide'),
  content: z.string()
    .min(10, 'Le commentaire doit contenir au moins 10 caractères')
    .max(1000, 'Le commentaire ne doit pas dépasser 1000 caractères'),
  rating: z.number()
    .int()
    .min(1, 'La note doit être entre 1 et 10')
    .max(10, 'La note doit être entre 1 et 10')
    .optional()
    .nullable(),
  eventId: z.string()
    .uuid('ID d\'événement invalide')
    .optional()
    .nullable(),
});

export const GetCommentsQuerySchema = z.object({
  eventId: z.string().uuid('ID d\'événement invalide').optional().nullable(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const UpdateCommentStatusSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});