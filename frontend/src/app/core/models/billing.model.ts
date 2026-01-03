import { SubscriptionPlan, SubscriptionStatus } from './user.model';

export interface SubscriptionTier {
  id: SubscriptionPlan;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  currency: string;
  maxCompanies: number;
  personasPerCompany: number;
  postsPerMonth: number | null;
  platforms: number | 'all';
  hasImages: boolean;
  hasVideo: boolean;
  features: string[];
}

export interface Subscription {
  id: string;
  organizationId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
}

export interface UsageStats {
  companiesUsed: number;
  companiesLimit: number;
  postsThisMonth: number;
  postsLimit: number | null;
  personasTotal: number;
  personasLimit: number;
}

export interface Invoice {
  id: string;
  number: string;
  amount: number;
  currency: string;
  status: 'paid' | 'open' | 'void' | 'uncollectible';
  pdfUrl: string;
  createdAt: string;
  paidAt?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'card';
  card: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

export interface CheckoutSessionRequest {
  plan: SubscriptionPlan;
  billingPeriod?: 'monthly' | 'yearly';
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
}

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: 'trial',
    name: 'Trial',
    priceMonthly: 0,
    priceYearly: 0,
    currency: 'CZK',
    maxCompanies: 1,
    personasPerCompany: 2,
    postsPerMonth: 8,
    platforms: 2,
    hasImages: false,
    hasVideo: false,
    features: ['1 firma', '2 persony', '8 postů/měsíc', '2 platformy'],
  },
  {
    id: 'basic',
    name: 'Basic',
    priceMonthly: 990,
    priceYearly: 9900,
    currency: 'CZK',
    maxCompanies: 1,
    personasPerCompany: 3,
    postsPerMonth: 20,
    platforms: 3,
    hasImages: false,
    hasVideo: false,
    features: ['1 firma', '3 persony', '20 postů/měsíc', '3 platformy'],
  },
  {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 2490,
    priceYearly: 24900,
    currency: 'CZK',
    maxCompanies: 2,
    personasPerCompany: 6,
    postsPerMonth: 50,
    platforms: 6,
    hasImages: true,
    hasVideo: false,
    features: ['2 firmy', '6 person/firma', '50 postů/měsíc', '6 platforem', 'AI obrázky'],
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    priceMonthly: 7490,
    priceYearly: 74900,
    currency: 'CZK',
    maxCompanies: 3,
    personasPerCompany: 12,
    postsPerMonth: null,
    platforms: 'all',
    hasImages: true,
    hasVideo: true,
    features: ['3 firmy', '12 person/firma', 'Neomezené posty', 'Všechny platformy', 'AI obrázky', 'AI video'],
  },
];
