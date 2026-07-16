import { Event as PrismaEvent } from '../../generated/prisma/index.js';
import type { Event } from '../../../surya-admin/src/types/index.js';

export interface AgendaItem {
  time: string;
  title: string;
  speaker: string;
}

export interface Sponsor {
  name: string;
  logo: string;
}

// Helper pour convertir les champs JSON en toute sécurité
const safeParseJsonArray = <T>(value: any, defaultValue: T[]): T[] => {
  if (!value) return defaultValue;
  
  // Si c'est déjà un tableau, le retourner
  if (Array.isArray(value)) {
    return value as T[];
  }
  
  // Si c'est une chaîne JSON, la parser
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed as T[];
      }
      return defaultValue;
    } catch {
      return defaultValue;
    }
  }
  
  return defaultValue;
};

// Helper pour convertir les chaînes JSON en tableau de strings
const safeParseStringArray = (value: any): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value as string[];
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter((item: any) => typeof item === 'string');
      }
      return [];
    } catch {
      return [];
    }
  }
  return [];
};

// Helper pour parser les sponsors
const safeParseSponsors = (value: any): Sponsor[] => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .filter((item: any) => item && typeof item === 'object' && item.name)
      .map((item: any) => ({
        name: String(item.name || ''),
        logo: item.logo ? String(item.logo) : '',
      }));
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item: any) => item && typeof item === 'object' && item.name)
          .map((item: any) => ({
            name: String(item.name || ''),
            logo: item.logo ? String(item.logo) : '',
          }));
      }
      return [];
    } catch {
      return [];
    }
  }
  return [];
};

// Prisma → Frontend
export const toFrontendEvent = (event: PrismaEvent): Event => {
  // Extraire highlights en toute sécurité
  const highlights = safeParseStringArray(event.highlights);
  
  // Extraire agenda en toute sécurité
  const agenda = safeParseJsonArray<AgendaItem>(event.agenda, []);
  
  // ✅ Extraire sponsors en toute sécurité
  const sponsors = safeParseSponsors(event.sponsors);

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    date: event.date,
    time: event.time,
    location: event.location,
    image: event.image,
    category: event.category.toLowerCase() as Event['category'],
    status: event.status.toLowerCase() as Event['status'],
    participants: event.participants,
    featured: event.featured,
    video_url: event.videoUrl,
    highlights,
    agenda,
    sponsors, // ✅ NOUVEAU
    created_at: event.createdAt.toISOString(),
    updated_at: event.updatedAt.toISOString(),
  };
};

// Frontend → Prisma
export const toPrismaEvent = (data: Partial<Event>) => {
  const result: any = {};
  
  if (data.title !== undefined) result.title = data.title;
  if (data.description !== undefined) result.description = data.description;
  if (data.date !== undefined) result.date = data.date;
  if (data.time !== undefined) result.time = data.time;
  if (data.location !== undefined) result.location = data.location;
  if (data.image !== undefined) result.image = data.image;
  if (data.category !== undefined) result.category = data.category.toUpperCase();
  if (data.status !== undefined) result.status = data.status.toUpperCase();
  if (data.participants !== undefined) result.participants = data.participants;
  if (data.featured !== undefined) result.featured = data.featured;
  if (data.video_url !== undefined) result.videoUrl = data.video_url;
  
  // Gestion des champs JSON
  if (data.highlights !== undefined) {
    result.highlights = Array.isArray(data.highlights) ? data.highlights : [];
  }
  if (data.agenda !== undefined) {
    result.agenda = Array.isArray(data.agenda) ? data.agenda : [];
  }
  // ✅ Gestion des sponsors
  if (data.sponsors !== undefined) {
    result.sponsors = Array.isArray(data.sponsors) 
      ? data.sponsors.filter((s: any) => s && s.name && s.name.trim() !== '')
      : [];
  }
  
  return result;
};

// Liste d'événements
export const toFrontendEvents = (events: PrismaEvent[]): Event[] =>
  events.map(toFrontendEvent);