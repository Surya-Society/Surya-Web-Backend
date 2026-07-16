import { z } from 'zod';

const AgendaItemSchema = z.object({
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Format d\'heure invalide (HH:MM)'),
  title: z.string().min(1, 'Le titre de l\'étape est requis'),
  speaker: z.string().optional(),
});

// ✅ NOUVEAU : Schéma pour les sponsors
const SponsorSchema = z.object({
  name: z.string().min(1, 'Le nom du sponsor est requis').max(100),
  logo: z.string().url('URL du logo invalide').optional().nullable(),
});

export const CreateEventSchema = z.object({
  title: z.string().min(3, 'Le titre doit contenir au moins 3 caractères').max(100),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères').max(1000).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format de date invalide (YYYY-MM-DD)'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Format d\'heure invalide (HH:MM)'),
  location: z.string().min(3, 'Le lieu doit contenir au moins 3 caractères').max(255),
  image: z.string().url('URL d\'image invalide').optional().nullable(),
  category: z.enum(['conference', 'webinar', 'workshop', 'community', 'launch']),
  status: z.enum(['upcoming', 'ongoing', 'past']),
  participants: z.number().int().min(0).default(0),
  featured: z.boolean().default(false),
  videoUrl: z.string().url('URL de vidéo invalide').optional().nullable(),
  highlights: z.array(z.string()).optional().default([]),
  agenda: z.array(AgendaItemSchema).optional().default([]),
  sponsors: z.array(SponsorSchema).optional().default([]), // ✅ NOUVEAU
  userId: z.string().uuid('ID utilisateur invalide').optional().nullable(),
});

export const UpdateEventSchema = CreateEventSchema.partial();

export const GetEventsQuerySchema = z.object({
  status: z.enum(['upcoming', 'ongoing', 'past', 'all']).default('all'),
  category: z.enum(['conference', 'webinar', 'workshop', 'community', 'launch', 'all']).default('all'),
  featured: z.string().transform(val => val === 'true').optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  offset: z.coerce.number().int().min(0).default(0).optional(),
});

export const BulkActionSchema = z.object({
  ids: z.array(z.string().uuid('ID invalide')).min(1, 'Au moins un ID est requis'),
  action: z.enum(['delete']),
});