import { Request, Response, NextFunction } from 'express';
import contactService from './contact.service.js';
import { GetContactSettingsSchema } from './contact.validator.js';
import { ZodError, ZodIssue } from 'zod';

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

/**
 * Récupère les paramètres de contact (public)
 */
export const getContactSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await contactService.getSettings();

    if (!settings) {
      // Retourner des valeurs par défaut si rien n'est configuré
      return res.json({
        success: true,
        data: {
          phones: ['+242 06 123 4567'],
          emails: ['contact@surya.education'],
          socialNetworks: [
            { id: '1', name: 'Facebook', icon: 'Facebook', url: 'https://facebook.com/surya', color: '#1877F2', active: true },
            { id: '2', name: 'Twitter', icon: 'Twitter', url: 'https://twitter.com/surya', color: '#000000', active: true },
            { id: '3', name: 'Instagram', icon: 'Instagram', url: 'https://instagram.com/surya', color: '#E4405F', active: true },
            { id: '4', name: 'YouTube', icon: 'YouTube', url: 'https://youtube.com/surya', color: '#FF0000', active: true },
            { id: '5', name: 'LinkedIn', icon: 'LinkedIn', url: 'https://linkedin.com/surya', color: '#0A66C2', active: true },
          ],
          address: 'Pointe-Noire, République du Congo',
          hours: 'Lun - Ven : 8h00 - 18h00',
          hoursWeekend: 'Sam : 9h00 - 13h00',
        },
      });
    }

    res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: formatZodErrors(error),
      });
    }
    next(error);
  }
};