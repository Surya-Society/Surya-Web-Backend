// packages/server-admin/src/middleware/validation.ts
import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

// ✅ Type générique pour n'importe quel schéma Zod (compatible v4)
type AnySchema = z.ZodType<any, any, any>;

export const validate = (schema: AnySchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        next(AppError.validation('Données invalides', errors));
      } else {
        next(error);
      }
    }
  };
};

export const validateBody = (schema: AnySchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        next(AppError.validation('Données invalides', errors));
      } else {
        next(error);
      }
    }
  };
};

export const validateQuery = (schema: AnySchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = await schema.parseAsync(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        next(AppError.validation('Paramètres de requête invalides', errors));
      } else {
        next(error);
      }
    }
  };
};

export const validateParams = (schema: AnySchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.params = await schema.parseAsync(req.params);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors = error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        next(AppError.validation('Paramètres d\'URL invalides', errors));
      } else {
        next(error);
      }
    }
  };
};

// ✅ Type simplifié pour l'export
export type ValidationSchema = z.ZodType<any, any, any>;