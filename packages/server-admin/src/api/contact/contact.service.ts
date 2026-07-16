// packages/server-admin/src/api/contact/contact.service.ts
import { prisma } from '../../lib/prisma.js';

export interface ContactSettingsInput {
  phones: string[];
  emails: string[];
  socialNetworks: {
    id: string;
    name: string;
    icon: string;
    url: string;
    color: string;
    active: boolean;
  }[];
  address?: string;
  hours?: string;
  hoursWeekend?: string;
}

export interface ContactSettingsResponse {
  id: string;
  phones: string[];
  emails: string[];
  socialNetworks: {
    id: string;
    name: string;
    icon: string;
    url: string;
    color: string;
    active: boolean;
  }[];
  address: string | null;
  hours: string | null;
  hoursWeekend: string | null;
  updatedAt: Date;
  updatedBy: string | null;
}

export class ContactService {
  /**
   * Récupère les paramètres de contact (public)
   */
  async getSettings(): Promise<ContactSettingsResponse | null> {
    const settings = await prisma.contactSettings.findFirst({
      orderBy: { updatedAt: 'desc' },
    });

    if (!settings) {
      return null;
    }

    return {
      id: settings.id,
      phones: settings.phones as string[],
      emails: settings.emails as string[],
      socialNetworks: settings.socialNetworks as any[],
      address: settings.address,
      hours: settings.hours,
      hoursWeekend: settings.hoursWeekend,
      updatedAt: settings.updatedAt,
      updatedBy: settings.updatedBy,
    };
  }

  /**
   * Met à jour les paramètres de contact (admin)
   */
  async updateSettings(data: ContactSettingsInput, userId?: string): Promise<ContactSettingsResponse> {
    // Vérifier si des paramètres existent déjà
    const existing = await prisma.contactSettings.findFirst();

    if (existing) {
      // Mettre à jour
      const updated = await prisma.contactSettings.update({
        where: { id: existing.id },
        data: {
          phones: data.phones || [],
          emails: data.emails || [],
          socialNetworks: data.socialNetworks || [],
          address: data.address,
          hours: data.hours,
          hoursWeekend: data.hoursWeekend,
          updatedBy: userId,
        },
      });

      return {
        id: updated.id,
        phones: updated.phones as string[],
        emails: updated.emails as string[],
        socialNetworks: updated.socialNetworks as any[],
        address: updated.address,
        hours: updated.hours,
        hoursWeekend: updated.hoursWeekend,
        updatedAt: updated.updatedAt,
        updatedBy: updated.updatedBy,
      };
    } else {
      // Créer
      const created = await prisma.contactSettings.create({
        data: {
          phones: data.phones || [],
          emails: data.emails || [],
          socialNetworks: data.socialNetworks || [],
          address: data.address,
          hours: data.hours,
          hoursWeekend: data.hoursWeekend,
          updatedBy: userId,
        },
      });

      return {
        id: created.id,
        phones: created.phones as string[],
        emails: created.emails as string[],
        socialNetworks: created.socialNetworks as any[],
        address: created.address,
        hours: created.hours,
        hoursWeekend: created.hoursWeekend,
        updatedAt: created.updatedAt,
        updatedBy: created.updatedBy,
      };
    }
  }
}

export default new ContactService();