/**
 * Pricing Plans Configuration
 * All prices in INR (Indian Rupees)
 */

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  credits: number;
  price: {
    inr: number;
    displayPrice: string;
  };
  features: string[];
  popular?: boolean;
  badge?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter Pack",
    description: "Perfect for trying out the platform",
    credits: 50,
    price: {
      inr: 499, // ~$6 USD
      displayPrice: "₹499",
    },
    features: [
      "50 credits",
      "~5 project generations",
      "Full AI analysis",
      "Market research",
      "PRD & validation",
      "Email support",
    ],
    badge: "Best for testing",
  },
  {
    id: "professional",
    name: "Professional",
    description: "For serious entrepreneurs",
    credits: 500,
    price: {
      inr: 3999, // ~$48 USD (20% discount on per-credit basis)
      displayPrice: "₹3,999",
    },
    features: [
      "500 credits",
      "~50 project generations",
      "Full technical architecture",
      "Database & API design",
      "Development roadmaps",
      "Priority support",
      "Save 20% per credit",
    ],
    popular: true,
    badge: "Most Popular",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For startups and agencies",
    credits: 2000,
    price: {
      inr: 12999, // ~$156 USD (35% discount on per-credit basis)
      displayPrice: "₹12,999",
    },
    features: [
      "2000 credits",
      "~200 project generations",
      "Everything in Professional",
      "Dedicated support",
      "Custom integrations",
      "Team collaboration",
      "Save 35% per credit",
    ],
    badge: "Best Value",
  },
];

/**
 * Get plan by ID
 */
export function getPlanById(planId: string): PricingPlan | undefined {
  return PRICING_PLANS.find((plan) => plan.id === planId);
}

/**
 * Calculate per-credit cost
 */
export function getPerCreditCost(plan: PricingPlan): number {
  return plan.price.inr / plan.credits;
}

/**
 * Get savings percentage compared to starter pack
 */
export function getSavingsPercentage(plan: PricingPlan): number {
  const starterPlan = PRICING_PLANS[0];
  const starterPerCredit = getPerCreditCost(starterPlan);
  const planPerCredit = getPerCreditCost(plan);
  
  return Math.round(((starterPerCredit - planPerCredit) / starterPerCredit) * 100);
}
