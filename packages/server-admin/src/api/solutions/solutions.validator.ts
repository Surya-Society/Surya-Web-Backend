// packages/server-admin/src/api/solutions/solutions.validator.ts
import { z } from 'zod';

export const SolutionTypeSchema = z.enum(['DESKTOP', 'MOBILE', 'WEB', 'API']);
export const SolutionStatusSchema = z.enum(['AVAILABLE', 'COMING_SOON', 'BETA', 'DEPRECATED']);

export const CreateSolutionSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  tagline: z.string().min(2, 'Le tagline doit contenir au moins 2 caractères'),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères'),
  logo: z.string().min(1, 'Le logo est requis'),
  demoVideo: z.string().url('URL de vidéo invalide').optional().nullable(),
  type: SolutionTypeSchema.default('DESKTOP'),
  status: SolutionStatusSchema.default('COMING_SOON'),
  availabilityDate: z.string().optional().nullable(),
  features: z.array(z.string()).default([]),
  screenshots: z.array(z.string()).default([]),
  gradientFrom: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale invalide').default('#2563EB'),
  gradientTo: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale invalide').default('#7C3AED'),
  iconGradientFrom: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale invalide').default('#2563EB'),
  iconGradientTo: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale invalide').default('#7C3AED'),
  badge: z.string().default('Populaire'),
  isFeatured: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const UpdateSolutionSchema = CreateSolutionSchema.partial();

export const GetSolutionsQuerySchema = z.object({
  status: z.enum(['available', 'coming_soon', 'beta', 'deprecated']).optional(),
  type: z.enum(['desktop', 'mobile', 'web', 'api']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});