// packages/server-client/src/api/contact/contact.service.ts
import { prisma } from '../../../lib/prisma';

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
}

export default new ContactService();