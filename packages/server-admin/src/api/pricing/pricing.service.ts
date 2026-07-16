// packages/server-admin/src/api/pricing/pricing.service.ts
import { prisma } from '../../lib/prisma.js';

export interface CreatePricingInput {
  name: string;
  badge: string;
  description: string;
  priceMonthly: number;
  priceQuarterly: number;
  priceAnnual: number;
  features: { name: string; included: boolean }[];
  isPopular?: boolean;
  isGold?: boolean;
}

export interface UpdatePricingInput extends Partial<CreatePricingInput> {}

export class PricingService {
  /**
   * Récupère tous les plans tarifaires
   */
  async getAllPlans() {
    return prisma.pricingPlan.findMany({
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Récupère un plan par son ID
   */
  async getPlanById(id: string) {
    return prisma.pricingPlan.findUnique({
      where: { id },
    });
  }

  /**
   * Vérifie si un plan existe déjà avec ce nom
   */
  async getPlanByName(name: string) {
    return prisma.pricingPlan.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
      },
    });
  }

  /**
   * Nettoie les données pour Prisma (évite les problèmes de null)
   */
  private cleanFeatures(features: { name: string; included: boolean }[] | undefined): any[] {
    if (!features || !Array.isArray(features) || features.length === 0) {
      return [];
    }
    return features.map(f => ({
      name: f.name || '',
      included: f.included === true,
    }));
  }

  /**
   * Crée un plan tarifaire avec vérification des doublons
   */
  async createPlan(data: CreatePricingInput) {
    // Vérification : plan avec le même nom ?
    const existingPlan = await this.getPlanByName(data.name);
    if (existingPlan) {
      throw new Error(`Un plan "${data.name}" existe déjà`);
    }

    // Nettoyer les features
    const cleanedFeatures = this.cleanFeatures(data.features);

    return prisma.pricingPlan.create({
      data: {
        name: data.name,
        badge: data.badge,
        description: data.description,
        priceMonthly: data.priceMonthly,
        priceQuarterly: data.priceQuarterly,
        priceAnnual: data.priceAnnual,
        features: cleanedFeatures,
        isPopular: data.isPopular || false,
        isGold: data.isGold || false,
      },
    });
  }

  /**
   * Met à jour un plan tarifaire avec vérification des doublons
   */
  async updatePlan(id: string, data: UpdatePricingInput) {
    // Si le nom est modifié, vérifier qu'il n'existe pas déjà
    if (data.name) {
      const existingPlan = await this.getPlanByName(data.name);
      if (existingPlan && existingPlan.id !== id) {
        throw new Error(`Un plan "${data.name}" existe déjà`);
      }
    }

    // Construire l'objet de mise à jour
    const updateData: any = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.badge !== undefined) updateData.badge = data.badge;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priceMonthly !== undefined) updateData.priceMonthly = data.priceMonthly;
    if (data.priceQuarterly !== undefined) updateData.priceQuarterly = data.priceQuarterly;
    if (data.priceAnnual !== undefined) updateData.priceAnnual = data.priceAnnual;
    if (data.isPopular !== undefined) updateData.isPopular = data.isPopular;
    if (data.isGold !== undefined) updateData.isGold = data.isGold;
    
    // Nettoyer les features avant de les assigner
    if (data.features !== undefined) {
      updateData.features = this.cleanFeatures(data.features);
    }

    updateData.updatedAt = new Date();

    return prisma.pricingPlan.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Supprime un plan tarifaire
   */
  async deletePlan(id: string) {
    return prisma.pricingPlan.delete({
      where: { id },
    });
  }

  /**
   * Duplique un plan tarifaire
   */
  async duplicatePlan(id: string) {
    const plan = await this.getPlanById(id);
    if (!plan) {
      throw new Error('Plan non trouvé');
    }

    const { id: _, createdAt, updatedAt, ...data } = plan;

    // Vérifier si une copie existe déjà
    const copyName = `${data.name} (copie)`;
    const existingCopy = await this.getPlanByName(copyName);
    const finalName = existingCopy ? `${copyName} ${Date.now()}` : copyName;

    // S'assurer que les features sont propres
    const cleanedFeatures = this.cleanFeatures(data.features as any);

    return prisma.pricingPlan.create({
      data: {
        name: finalName,
        badge: data.badge,
        description: data.description,
        priceMonthly: data.priceMonthly,
        priceQuarterly: data.priceQuarterly,
        priceAnnual: data.priceAnnual,
        features: cleanedFeatures,
        isPopular: data.isPopular || false,
        isGold: data.isGold || false,
      },
    });
  }

  /**
   * Récupère les statistiques des plans
   */
  async getStats() {
    const [total, popular, gold] = await Promise.all([
      prisma.pricingPlan.count(),
      prisma.pricingPlan.count({ where: { isPopular: true } }),
      prisma.pricingPlan.count({ where: { isGold: true } }),
    ]);

    const avgMonthly = await prisma.pricingPlan.aggregate({
      _avg: { priceMonthly: true },
    });

    return {
      total,
      popular,
      gold,
      averageMonthlyPrice: avgMonthly._avg.priceMonthly || 0,
    };
  }
}

export default new PricingService();