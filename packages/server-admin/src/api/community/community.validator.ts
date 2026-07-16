// src/api/community/community.validator.ts
import { z } from 'zod';

export const GetCommunityMembersSchema = z.object({
  status: z.enum(['PENDING', 'ACTIVE', 'BLOCKED', 'all']).default('all'),
  role: z.enum(['MEMBER', 'MODERATOR', 'ADMIN', 'all']).default('all'),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const CreateCommunityMemberSchema = z.object({
  name: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne doit pas dépasser 100 caractères'),
  email: z.string().email('Email invalide'),
  password: z.string()
    .min(6, 'Le mot de passe doit contenir au moins 6 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre')
    .regex(/[^A-Za-z0-9]/, 'Le mot de passe doit contenir au moins un caractère spécial'),
});

export const UpdateCommunityMemberSchema = z.object({
  name: z.string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne doit pas dépasser 100 caractères')
    .optional(),
  email: z.string().email('Email invalide').optional(),
  avatar: z.string().url('URL d\'avatar invalide').optional().nullable(),
  status: z.enum(['PENDING', 'ACTIVE', 'BLOCKED']).optional(),
  role: z.enum(['MEMBER', 'MODERATOR', 'ADMIN']).optional(),
});