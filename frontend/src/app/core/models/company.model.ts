export type CompanyStatus = 'draft' | 'onboarding' | 'active' | 'paused';

export interface Company {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  status: CompanyStatus;
  industry?: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  dna?: CompanyDNA;
  personaCount: number;
  pendingApprovals: number;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyDNA {
  id: string;
  companyId: string;

  // Brand Identity
  mission?: string;
  vision?: string;
  values: string[];
  usp?: string;
  tagline?: string;
  logoUrlPrimary?: string;
  logoUrlIcon?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  fontPrimary?: string;
  fontSecondary?: string;
  emojiStyle: string[];
  forbiddenWords: string[];

  // Business Facts
  legalName?: string;
  foundedYear?: number;
  employeeCount?: string;
  revenueRange?: string;
  operatingMarkets: string[];
  businessType?: string;
  businessModel?: string;
  keyPartners: string[];
  taxId?: string;
  stockSymbol?: string;

  // Social Media
  bestPlatform?: string;
  postingFrequency?: string;
  preferredFormat?: string;
  avgEngagementRate?: number;
  topHashtags: string[];
  brandedHashtag?: string;
  communitySizeTotal?: number;
  responseTime?: string;
  influencerMentions: string[];
  socialHandles: SocialHandles;

  // SEO & Tech
  metaTitle?: string;
  metaDescription?: string;
  topKeywordsOrganic: string[];
  domainAuthority?: number;
  blogUrl?: string;
  websiteSpeed?: string;
  technologyStack: TechnologyStack;

  // Reputation
  googleRating?: number;
  googleReviewsCount?: number;
  trustpilotScore?: number;
  featuredTestimonial?: string;
  awards: string[];
  certifications: string[];
  pressMentions: string[];

  // Audience
  targetAudience?: string;
  audienceAgeRange?: string;
  audienceGenderSplit?: string;
  audienceEducation?: string;
  audienceIncome?: string;
  audienceInterests: string[];
  audienceGeneration?: string;
  buyingMotivation?: string;
  audiencePainPoints: string[];
  audienceDesires: string[];

  // Products
  flagshipProduct?: string;
  priceLevel?: string;
  productCategories: string[];
  newArrivalFrequency?: string;
  salesCycleLength?: string;
  deliveryTime?: string;
  freeShippingLimit?: number;
  supportChannels: string[];

  // Local Business
  isLocalBusiness: boolean;
  openingHours: OpeningHours;
  hasParking: boolean;
  wheelchairAccess: boolean;
  petFriendly: boolean;
  reservationLink?: string;
  menuLink?: string;

  // Content DNA
  contentThemes: string[];
  industryTopics: string[];
  toneFormalCasual: number;
  toneSeriousPlayful: number;
  toneRespectfulIrreverent: number;
  toneMatterOfFactEnthusiastic: number;
  preferredWords: string[];
  avoidedWords: string[];
  competitors: string[];
  hashtags: string[];

  // AI Configuration
  aiSafetyLevel: string;
  aiCreativityTemp: number;
  aiPostLengthPref: string;
  aiEmojiDensity: string;
  aiLanguageVariant: string;
  aiNegativePrompts: string[];
  aiInstructions?: string;

  // Scraping metadata
  scrapedFromUrl?: string;
  scrapedAt?: string;

  createdAt: string;
  updatedAt: string;
}

export interface SocialHandles {
  youtube?: string;
  tiktok?: string;
  pinterest?: string;
  threads?: string;
  telegram?: string;
}

export interface TechnologyStack {
  cms?: string;
  analytics?: string[];
  marketingTools?: string[];
}

export interface OpeningHours {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export interface ToneOfVoice {
  formality: 'formal' | 'neutral' | 'casual';
  enthusiasm: 'reserved' | 'balanced' | 'enthusiastic';
  humor: 'serious' | 'occasional' | 'frequent';
  technicality: 'simple' | 'moderate' | 'technical';
}

export interface BrandColors {
  primary: string;
  secondary: string;
  accent: string;
}

export interface CreateCompanyDto {
  name: string;
  industry?: string;
  website?: string;
  description?: string;
}

export interface UpdateCompanyDto extends Partial<CreateCompanyDto> {
  status?: CompanyStatus;
}

export interface UpdateCompanyDNADto {
  // Brand Identity
  mission?: string;
  vision?: string;
  values?: string[];
  usp?: string;
  tagline?: string;
  logoUrlPrimary?: string;
  logoUrlIcon?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  backgroundColor?: string;
  fontPrimary?: string;
  fontSecondary?: string;
  emojiStyle?: string[];
  forbiddenWords?: string[];

  // Business Facts
  legalName?: string;
  foundedYear?: number;
  employeeCount?: string;
  revenueRange?: string;
  operatingMarkets?: string[];
  businessType?: string;
  businessModel?: string;
  keyPartners?: string[];
  taxId?: string;
  stockSymbol?: string;

  // Social Media
  bestPlatform?: string;
  postingFrequency?: string;
  preferredFormat?: string;
  avgEngagementRate?: number;
  topHashtags?: string[];
  brandedHashtag?: string;
  communitySizeTotal?: number;
  responseTime?: string;
  influencerMentions?: string[];
  socialHandles?: SocialHandles;

  // SEO & Tech
  metaTitle?: string;
  metaDescription?: string;
  topKeywordsOrganic?: string[];
  domainAuthority?: number;
  blogUrl?: string;
  websiteSpeed?: string;
  technologyStack?: TechnologyStack;

  // Reputation
  googleRating?: number;
  googleReviewsCount?: number;
  trustpilotScore?: number;
  featuredTestimonial?: string;
  awards?: string[];
  certifications?: string[];
  pressMentions?: string[];

  // Audience
  targetAudience?: string;
  audienceAgeRange?: string;
  audienceGenderSplit?: string;
  audienceEducation?: string;
  audienceIncome?: string;
  audienceInterests?: string[];
  audienceGeneration?: string;
  buyingMotivation?: string;
  audiencePainPoints?: string[];
  audienceDesires?: string[];

  // Products
  flagshipProduct?: string;
  priceLevel?: string;
  productCategories?: string[];
  newArrivalFrequency?: string;
  salesCycleLength?: string;
  deliveryTime?: string;
  freeShippingLimit?: number;
  supportChannels?: string[];

  // Local Business
  isLocalBusiness?: boolean;
  openingHours?: OpeningHours;
  hasParking?: boolean;
  wheelchairAccess?: boolean;
  petFriendly?: boolean;
  reservationLink?: string;
  menuLink?: string;

  // Content DNA
  contentThemes?: string[];
  industryTopics?: string[];
  toneFormalCasual?: number;
  toneSeriousPlayful?: number;
  toneRespectfulIrreverent?: number;
  toneMatterOfFactEnthusiastic?: number;
  preferredWords?: string[];
  avoidedWords?: string[];
  competitors?: string[];
  hashtags?: string[];

  // AI Configuration
  aiSafetyLevel?: string;
  aiCreativityTemp?: number;
  aiPostLengthPref?: string;
  aiEmojiDensity?: string;
  aiLanguageVariant?: string;
  aiNegativePrompts?: string[];
  aiInstructions?: string;
}

export interface CompanySearchResult {
  placeId: string;
  name: string;
  address: string;
  website?: string;
  phone?: string;
}
