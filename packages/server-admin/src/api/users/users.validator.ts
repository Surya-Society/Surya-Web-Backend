// packages/server-admin/src/api/users/users.validator.ts
import { z } from 'zod';

// ✅ Mot de passe fort
export const passwordSchema = z.string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
  .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
  .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
  .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre')
  .regex(/[^A-Za-z0-9]/, 'Le mot de passe doit contenir au moins un caractère spécial');

// ✅ Email avec validation personnalisée (format + domaine)
export const emailSchema = z.string()
  .email('Email invalide')
  .min(1, 'L\'email est requis')
  .max(255, 'L\'email ne doit pas dépasser 255 caractères')
  .refine(
    (email) => {
      // Vérification supplémentaire du format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
    { message: 'Format d\'email invalide' }
  );

export const CreateUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(100),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER']).default('VIEWER'),
  status: z.enum(['ACTIVE', 'BLOCKED', 'PENDING']).default('PENDING'),
  avatar: z.string().url('URL d\'avatar invalide').optional().nullable(),
});

export const UpdateUserSchema = CreateUserSchema.omit({ password: true }).partial();

export const GetUsersQuerySchema = z.object({
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER', 'all']).default('all'),
  status: z.enum(['ACTIVE', 'BLOCKED', 'PENDING', 'all']).default('all'),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const BulkActionSchema = z.object({
  ids: z.array(z.string().uuid('ID invalide')).min(1, 'Au moins un ID est requis'),
  action: z.enum(['activate', 'block', 'delete']),
});