import { PricingPlan as PrismaPricingPlan } from '../../generated/prisma/index.js';

export interface FrontendPricingPlan {
  id: string;
  name: string;
  badge: string;
  description: string;
  price: {
    monthly: number;
    quarterly: number;
    annual: number;
  };
  features: { name: string; included: boolean }[];
  isPopular: boolean;
  isGold: boolean;
  created_at: string;
  updated_at: string;
}

// Prisma → Frontend
export const toFrontendPricingPlan = (plan: PrismaPricingPlan): FrontendPricingPlan => ({
  id: plan.id,
  name: plan.name,
  badge: plan.badge,
  description: plan.description,
  price: {
    monthly: plan.priceMonthly,
    quarterly: plan.priceQuarterly,
    annual: plan.priceAnnual,
  },
  features: plan.features as { name: string; included: boolean }[],
  isPopular: plan.isPopular,
  isGold: plan.isGold,
  created_at: plan.createdAt.toISOString(),
  updated_at: plan.updatedAt.toISOString(),
});

// Frontend → Prisma
export const toPrismaPricingPlan = (data: Partial<FrontendPricingPlan>) => {
  const result: any = {};
  
  if (data.name !== undefined) result.name = data.name;
  if (data.badge !== undefined) result.badge = data.badge;
  if (data.description !== undefined) result.description = data.description;
  if (data.price !== undefined) {
    if (data.price.monthly !== undefined) result.priceMonthly = data.price.monthly;
    if (data.price.quarterly !== undefined) result.priceQuarterly = data.price.quarterly;
    if (data.price.annual !== undefined) result.priceAnnual = data.price.annual;
  }
  if (data.features !== undefined) result.features = data.features;
  if (data.isPopular !== undefined) result.isPopular = data.isPopular;
  if (data.isGold !== undefined) result.isGold = data.isGold;
  
  return result;
};

// Liste de plans
export const toFrontendPricingPlans = (plans: PrismaPricingPlan[]): FrontendPricingPlan[] =>
  plans.map(toFrontendPricingPlan);