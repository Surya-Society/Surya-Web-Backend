// src/api/team/team.validator.ts
import { z } from 'zod';

const socialSchema = z.object({
  linkedin: z.string().url('URL LinkedIn invalide').optional().nullable(),
  github: z.string().url('URL GitHub invalide').optional().nullable(),
  twitter: z.string().url('URL Twitter invalide').optional().nullable(),
});

export const CreateTeamMemberSchema = z.object({
  name: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne doit pas dépasser 100 caractères'),
  role: z.string()
    .min(2, 'Le rôle doit contenir au moins 2 caractères')
    .max(100, 'Le rôle ne doit pas dépasser 100 caractères'),
  bio: z.string()
    .min(10, 'La biographie doit contenir au moins 10 caractères')
    .max(500, 'La biographie ne doit pas dépasser 500 caractères'),
  image: z.string()
    .url('URL d\'image invalide')
    .or(z.string().startsWith('data:image/', 'Format d\'image invalide')),
  social: socialSchema.optional(),
  status: z.enum(['active', 'inactive']).default('active'),
  order: z.number().int().min(0).optional(),
});

export const UpdateTeamMemberSchema = CreateTeamMemberSchema.partial();

export const GetTeamMembersQuerySchema = z.object({
  status: z.enum(['active', 'inactive', 'all']).default('all'),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const ReorderTeamMembersSchema = z.object({
  ids: z.array(z.string().uuid('ID invalide'))
    .min(2, 'Au moins 2 IDs sont requis pour réorganiser'),
});

export const BulkActionSchema = z.object({
  ids: z.array(z.string().uuid('ID invalide')).min(1, 'Au moins un ID est requis'),
  action: z.enum(['activate', 'deactivate', 'delete']),
});

// Schéma pour les routes publiques (client)
export const GetPublicTeamQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});