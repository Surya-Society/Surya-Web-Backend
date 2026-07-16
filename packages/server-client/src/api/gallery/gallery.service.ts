// packages/server-client/src/api/gallery/gallery.service.ts
import { prisma } from '../../../lib/prisma.js';

export type GallerySection = 
  | 'HOMEPAGE_CAROUSEL'
  | 'ABOUT_TEAM'
  | 'ABOUT_VIDEO'
  | 'PRICING_IMAGES'
  | 'EVENTS_VIDEOS'
  | 'CONTACT_MAP';

export type GalleryItemType = 'IMAGE' | 'VIDEO';

export interface GalleryItem {
  id: string;
  title: string;
  description?: string | null; // ✅ Accepter null pour correspondre à Prisma
  url: string;
  thumbnail?: string | null; // ✅ Accepter null pour correspondre à Prisma
  type: GalleryItemType;
  section: GallerySection;
  order: number;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetGalleryItemsOptions {
  section?: GallerySection;
  type?: GalleryItemType;
  limit?: number;
  offset?: number;
}

// ✅ Fonction helper pour transformer les données Prisma en GalleryItem
const mapGalleryItem = (item: any): GalleryItem => ({
  id: item.id,
  title: item.title,
  description: item.description,
  url: item.url,
  thumbnail: item.thumbnail,
  type: item.type,
  section: item.section,
  order: item.order,
  metadata: item.metadata,
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

export class GalleryService {
  /**
   * Récupère les éléments de la galerie par section (public)
   */
  async getItemsBySection(section: GallerySection): Promise<GalleryItem[]> {
    const items = await prisma.galleryItem.findMany({
      where: { section },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        thumbnail: true,
        type: true,
        section: true,
        order: true,
        metadata: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return items.map(mapGalleryItem);
  }

  /**
   * Récupère les éléments de la galerie avec filtres (public)
   */
  async getItems(options: GetGalleryItemsOptions = {}): Promise<{
    data: GalleryItem[];
    meta: { total: number; limit: number; offset: number; hasMore: boolean };
  }> {
    const { section, type, limit = 50, offset = 0 } = options;

    const where: any = {};

    if (section) {
      where.section = section;
    }

    if (type) {
      where.type = type;
    }

    const [items, total] = await Promise.all([
      prisma.galleryItem.findMany({
        where,
        orderBy: [
          { section: 'asc' },
          { order: 'asc' },
          { createdAt: 'desc' },
        ],
        take: limit,
        skip: offset,
        select: {
          id: true,
          title: true,
          description: true,
          url: true,
          thumbnail: true,
          type: true,
          section: true,
          order: true,
          metadata: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.galleryItem.count({ where }),
    ]);

    return {
      data: items.map(mapGalleryItem),
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un élément de galerie par ID (public)
   */
  async getItemById(id: string): Promise<GalleryItem | null> {
    const item = await prisma.galleryItem.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        thumbnail: true,
        type: true,
        section: true,
        order: true,
        metadata: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return item ? mapGalleryItem(item) : null;
  }

  /**
   * Récupère les images du carrousel de la page d'accueil
   */
  async getHomepageCarousel(): Promise<GalleryItem[]> {
    return this.getItemsBySection('HOMEPAGE_CAROUSEL');
  }

  /**
   * Récupère les photos de l'équipe (page À Propos)
   */
  async getAboutTeamImages(): Promise<GalleryItem[]> {
    return this.getItemsBySection('ABOUT_TEAM');
  }

  /**
   * Récupère la vidéo de la page À Propos
   */
  async getAboutVideo(): Promise<GalleryItem | null> {
    const items = await this.getItemsBySection('ABOUT_VIDEO');
    return items.length > 0 ? items[0] : null;
  }

  /**
   * Récupère les images de la page Tarifs
   */
  async getPricingImages(): Promise<GalleryItem[]> {
    return this.getItemsBySection('PRICING_IMAGES');
  }

  /**
   * Récupère les vidéos de la page Événements
   */
  async getEventsVideos(): Promise<GalleryItem[]> {
    return this.getItemsBySection('EVENTS_VIDEOS');
  }

  /**
   * Récupère l'image de la carte (page Contact)
   */
  async getContactMap(): Promise<GalleryItem | null> {
    const items = await this.getItemsBySection('CONTACT_MAP');
    return items.length > 0 ? items[0] : null;
  }
}

export default new GalleryService();