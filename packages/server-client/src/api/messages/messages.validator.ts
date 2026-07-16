import { z } from 'zod';

export const CreateMessageSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100),
  email: z.string().email('Email invalide'),
  subject: z.string().min(3, 'Le sujet doit contenir au moins 3 caractères').max(200),
  message: z.string().min(10, 'Le message doit contenir au moins 10 caractères').max(2000),
  phone: z.string().optional().nullable(),
  institution: z.string().optional().nullable(),
});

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