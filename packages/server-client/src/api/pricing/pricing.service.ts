// packages/server-client/src/api/pricing/pricing.service.ts
import { prisma } from '../../../lib/prisma.js';

export class PricingService {
  async getPublicPlans() {
    const plans = await prisma.pricingPlan.findMany({
      orderBy: { createdAt: 'asc' },
    });
    
    return plans.map(plan => ({
      id: plan.id,
      name: plan.name,
      badge: plan.badge,
      description: plan.description,
      price: {
        monthly: plan.priceMonthly,
        quarterly: plan.priceQuarterly,
        annual: plan.priceAnnual,
      },
      features: plan.features as Array<{ name: string; included: boolean }>,
      isPopular: plan.isPopular,
      isGold: plan.isGold,
      created_at: plan.createdAt.toISOString(),
      updated_at: plan.updatedAt.toISOString(),
    }));
  }

  async getPublicPlanById(id: string) {
    const plan = await prisma.pricingPlan.findUnique({
      where: { id },
    });
    
    if (!plan) return null;
    
    return {
      id: plan.id,
      name: plan.name,
      badge: plan.badge,
      description: plan.description,
      price: {
        monthly: plan.priceMonthly,
        quarterly: plan.priceQuarterly,
        annual: plan.priceAnnual,
      },
      features: plan.features as Array<{ name: string; included: boolean }>,
      isPopular: plan.isPopular,
      isGold: plan.isGold,
      created_at: plan.createdAt.toISOString(),
      updated_at: plan.updatedAt.toISOString(),
    };
  }

  // ✅ Nouvelle méthode pour les statistiques
  async getPricingStats() {
    const plans = await prisma.pricingPlan.findMany();
    
    const total = plans.length;
    const popular = plans.filter(p => p.isPopular).length;
    const gold = plans.filter(p => p.isGold).length;
    const averageMonthlyPrice = total > 0 
      ? plans.reduce((acc, p) => acc + p.priceMonthly, 0) / total 
      : 0;

    return {
      total,
      popular,
      gold,
      averageMonthlyPrice: Math.round(averageMonthlyPrice),
    };
  }
}

export default new PricingService();