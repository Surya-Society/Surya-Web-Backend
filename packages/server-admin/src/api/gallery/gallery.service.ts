// packages/server-admin/src/api/gallery/gallery.service.ts
import { prisma } from '../../lib/prisma.js';
import { GallerySection, GalleryItemType } from '../../../../../generated/prisma/index';

export interface CreateGalleryItemInput {
  title: string;
  description?: string;
  url: string;
  thumbnail?: string;
  type: GalleryItemType;
  section: GallerySection;
  order?: number;
  metadata?: any;
  createdBy?: string;
}

export interface UpdateGalleryItemInput {
  title?: string;
  description?: string;
  url?: string;
  thumbnail?: string;
  type?: GalleryItemType;
  section?: GallerySection;
  order?: number;
  metadata?: any;
}

export interface GetGalleryItemsOptions {
  section?: GallerySection;
  type?: GalleryItemType;
  limit?: number;
  offset?: number;
  search?: string;
}

export class GalleryService {
  /**
   * Récupère les éléments de la galerie
   */
  async getItems(options: GetGalleryItemsOptions = {}) {
    const { section, type, limit = 100, offset = 0, search } = options;

    const where: any = {};

    if (section) {
      where.section = section;
    }

    if (type) {
      where.type = type;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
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
      }),
      prisma.galleryItem.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Récupère un élément par son ID
   */
  async getItemById(id: string) {
    return prisma.galleryItem.findUnique({
      where: { id },
    });
  }

  /**
   * Récupère les éléments par section
   */
  async getItemsBySection(section: GallerySection) {
    return prisma.galleryItem.findMany({
      where: { section },
      orderBy: { order: 'asc' },
    });
  }

  /**
   * Crée un nouvel élément de galerie
   */
  async createItem(data: CreateGalleryItemInput) {
    // Calculer l'ordre si non fourni
    let order = data.order ?? 0;
    if (!data.order) {
      const lastItem = await prisma.galleryItem.findFirst({
        where: { section: data.section },
        orderBy: { order: 'desc' },
      });
      order = (lastItem?.order ?? 0) + 1;
    }

    return prisma.galleryItem.create({
      data: {
        title: data.title,
        description: data.description,
        url: data.url,
        thumbnail: data.thumbnail,
        type: data.type,
        section: data.section,
        order,
        metadata: data.metadata,
        createdBy: data.createdBy,
      },
    });
  }

  /**
   * Met à jour un élément de galerie
   */
  async updateItem(id: string, data: UpdateGalleryItemInput) {
    return prisma.galleryItem.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        url: data.url,
        thumbnail: data.thumbnail,
        type: data.type,
        section: data.section,
        order: data.order,
        metadata: data.metadata,
      },
    });
  }

  /**
   * Supprime un élément de galerie
   */
  async deleteItem(id: string) {
    return prisma.galleryItem.delete({
      where: { id },
    });
  }

  /**
   * Réorganise les éléments d'une section
   */
  async reorderItems(section: GallerySection, itemIds: string[]) {
    const updates = itemIds.map((id, index) =>
      prisma.galleryItem.update({
        where: { id },
        data: { order: index + 1 },
      })
    );

    await prisma.$transaction(updates);
  }

  /**
   * Supprime tous les éléments d'une section
   */
  async deleteItemsBySection(section: GallerySection) {
    return prisma.galleryItem.deleteMany({
      where: { section },
    });
  }
}

export default new GalleryService();