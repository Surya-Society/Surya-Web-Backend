import { z } from 'zod';

// ─── VALIDATEURS COMMUNS ──────────────────────────────────────────────

export const uuidSchema = z.string().uuid('ID invalide');

export const emailSchema = z.string()
  .email('Email invalide')
  .min(5, 'Email trop court')
  .max(255, 'Email trop long');

export const urlSchema = z.string()
  .url('URL invalide')
  .optional()
  .nullable();

export const textSchema = (options: { min?: number; max?: number; required?: boolean } = {}) => {
  const { min = 1, max = 1000, required = true } = options;
  
  // Démarrer avec une base
  let schema: z.ZodString | z.ZodOptional<z.ZodString> = z.string();
  
  // Ajouter les contraintes de longueur
  schema = (schema as z.ZodString).min(min, `Doit contenir au moins ${min} caractères`);
  schema = (schema as z.ZodString).max(max, `Ne doit pas dépasser ${max} caractères`);
  
  // Rendre optionnel si nécessaire
  if (!required) {
    schema = (schema as z.ZodString).optional();
  }
  
  return schema;
};

export const numberSchema = (options: { min?: number; max?: number; required?: boolean } = {}) => {
  const { min = 0, max = 999999, required = true } = options;
  
  // Démarrer avec une base
  let schema: z.ZodNumber | z.ZodOptional<z.ZodNumber> = z.number()
    .int('Doit être un nombre entier');
  
  // Ajouter les contraintes de plage
  schema = (schema as z.ZodNumber).min(min, `Doit être supérieur ou égal à ${min}`);
  schema = (schema as z.ZodNumber).max(max, `Doit être inférieur ou égal à ${max}`);
  
  // Rendre optionnel si nécessaire
  if (!required) {
    schema = (schema as z.ZodNumber).optional();
  }
  
  return schema;
};

export const dateSchema = (options: { required?: boolean } = {}) => {
  const { required = true } = options;
  let schema: z.ZodString | z.ZodOptional<z.ZodString> = z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format de date invalide (YYYY-MM-DD)');
  
  if (!required) {
    schema = (schema as z.ZodString).optional();
  }
  
  return schema;
};

export const timeSchema = (options: { required?: boolean } = {}) => {
  const { required = true } = options;
  let schema: z.ZodString | z.ZodOptional<z.ZodString> = z.string()
    .regex(/^\d{2}:\d{2}$/, 'Format d\'heure invalide (HH:MM)');
  
  if (!required) {
    schema = (schema as z.ZodString).optional();
  }
  
  return schema;
};

export const phoneSchema = z.string()
  .regex(/^(\+?\d{1,4}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{6,15}$/, 'Numéro de téléphone invalide')
  .optional()
  .nullable();

export const passwordSchema = z.string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
  .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
  .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
  .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre')
  .regex(/[^A-Za-z0-9]/, 'Le mot de passe doit contenir au moins un caractère spécial');

// ─── VALIDATEURS DE PAGINATION ────────────────────────────────────────

export const PaginationValidator = {
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
};

// ─── EXPORT PAR DÉFAUT ────────────────────────────────────────────────

export default {
  uuidSchema,
  emailSchema,
  urlSchema,
  textSchema,
  numberSchema,
  dateSchema,
  timeSchema,
  phoneSchema,
  passwordSchema,
  PaginationValidator,
};