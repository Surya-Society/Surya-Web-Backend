import { Request, Response, NextFunction } from 'express';
import contactService from './contact.service.js';
import { UpdateContactSettingsSchema } from './contact.validator.js';
import { ZodError, ZodIssue } from 'zod';

const formatZodErrors = (error: ZodError): { field: string; message: string }[] => {
  return error.issues.map((issue: ZodIssue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
};

/**
 * Nettoie les données pour éviter les problèmes de type (null → undefined)
 */
const cleanContactData = (data: any): any => {
  const cleaned = { ...data };
  
  // Remplacer null par undefined pour address
  if (cleaned.address === null) {
    cleaned.address = undefined;
  }
  
  // Remplacer null par undefined pour hours
  if (cleaned.hours === null) {
    cleaned.hours = undefined;
  }
  
  // Remplacer null par undefined pour hoursWeekend
  if (cleaned.hoursWeekend === null) {
    cleaned.hoursWeekend = undefined;
  }
  
  // S'assurer que phones est un tableau
  if (!Array.isArray(cleaned.phones)) {
    cleaned.phones = [];
  }
  
  // S'assurer que emails est un tableau
  if (!Array.isArray(cleaned.emails)) {
    cleaned.emails = [];
  }
  
  // S'assurer que socialNetworks est un tableau
  if (!Array.isArray(cleaned.socialNetworks)) {
    cleaned.socialNetworks = [];
  }
  
  return cleaned;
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
    next(error);
  }
};

/**
 * Met à jour les paramètres de contact (admin)
 */
export const updateContactSettings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Nettoyer les données avant validation
    const cleanedBody = cleanContactData(req.body);
    const validatedData = UpdateContactSettingsSchema.parse(cleanedBody);
    
    // Nettoyer à nouveau après validation
    const finalData = {
      phones: validatedData.phones || [],
      emails: validatedData.emails || [],
      socialNetworks: validatedData.socialNetworks || [],
      address: validatedData.address || undefined,
      hours: validatedData.hours || undefined,
      hoursWeekend: validatedData.hoursWeekend || undefined,
    };
    
    const user = (req as any).user;
    
    const settings = await contactService.updateSettings(finalData, user?.id);

    res.json({
      success: true,
      message: 'Paramètres de contact mis à jour avec succès',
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