// packages/server-admin/src/api/contact/contact.validator.ts
import { z } from 'zod';

const SocialNetworkSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Le nom est requis'),
  icon: z.string().min(1, 'L\'icône est requise'),
  url: z.string().url('URL invalide'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale invalide'),
  active: z.boolean().default(true),
});

export const UpdateContactSettingsSchema = z.object({
  phones: z.array(z.string()).default([]),
  emails: z.array(z.string().email('Email invalide')).default([]),
  socialNetworks: z.array(SocialNetworkSchema).default([]),
  address: z.string().optional().nullable(),
  hours: z.string().optional().nullable(),
  hoursWeekend: z.string().optional().nullable(),
});