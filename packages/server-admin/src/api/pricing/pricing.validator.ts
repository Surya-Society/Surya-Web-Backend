import { z } from 'zod';

export const CreatePricingSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(50),
  badge: z.string().min(2, 'Le badge doit contenir au moins 2 caractères').max(30),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères').max(500),
  priceMonthly: z.number().int().min(0, 'Le prix mensuel doit être supérieur ou égal à 0'),
  priceQuarterly: z.number().int().min(0, 'Le prix trimestriel doit être supérieur ou égal à 0'),
  priceAnnual: z.number().int().min(0, 'Le prix annuel doit être supérieur ou égal à 0'),
  features: z.array(z.object({
    name: z.string().min(1, 'Le nom de la fonctionnalité est requis'),
    included: z.boolean(),
  })).min(1, 'Au moins une fonctionnalité est requise'),
  isPopular: z.boolean().default(false),
  isGold: z.boolean().default(false),
});

export const UpdatePricingSchema = CreatePricingSchema.partial();