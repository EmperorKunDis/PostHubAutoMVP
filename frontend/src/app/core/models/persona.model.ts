export type JungArchetype =
  | 'innocent'
  | 'everyman'
  | 'hero'
  | 'outlaw'
  | 'explorer'
  | 'creator'
  | 'ruler'
  | 'magician'
  | 'lover'
  | 'caregiver'
  | 'jester'
  | 'sage';

export type MBTIType =
  | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
  | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
  | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
  | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP';

export type PersonaStatus = 'draft' | 'active' | 'archived';

export interface Persona {
  id: string;
  companyId: string;
  status: PersonaStatus;
  isAiGenerated: boolean;
  generationModel?: string;

  // Basic Info
  name: string;
  nickname?: string;
  bio?: string;
  avatarUrl?: string;

  // Identity
  jobTitlePublic?: string;
  jobTitleInternal?: string;
  age?: number;
  gender?: string;
  location?: string;
  educationLevel?: string;
  almaMater?: string;
  yearsExperience?: number;
  originStory?: string;
  currentState?: string;

  // Psychology
  archetype: JungArchetype;
  mbti: MBTIType;
  enneagramType?: string;
  bigFiveTraits: BigFiveTraits;
  archetypeMix: ArchetypeMix;
  values: string[];
  coreValues: string[];
  frustrations: string[];
  petPeeves: string[];
  motivators: string[];
  optimismLevel?: number;
  riskTolerance?: number;

  // Writing Style
  vocabularyLevel: string;
  sentenceStyle: string;
  humorLevel: number;
  formalityLevel: number;
  complexityLevel?: string;
  sentenceLengthPref?: string;
  vocabularyType?: string;
  activePassiveRatio?: number;
  perspective?: string;
  swearWordsFrequency?: number;
  buzzwordUsage?: number;
  metaphorDensity?: number;
  usesRhetoricalQuestions: boolean;
  usesFillers: boolean;
  humorStyle?: string;
  culturalReferences: string[];
  catchphrases: string[];

  // Formatting
  signaturePhrases: string[];
  emojiUsage: string;
  emojiFrequency?: number;
  emojiSelectionLogic?: string;
  capitalizationStyle?: string;
  punctuationStyle?: string;
  bulletPointsUsage?: string;
  paragraphStructure?: string;
  linkPresentation?: string;
  hashtagStyle?: string;
  visualHooks: string[];

  // Expertise
  expertiseTopics: string[];
  contentAngles: string[];
  primaryNiche?: string;
  secondaryTopics: string[];
  authorityLevel?: string;
  knowledgeGaps: string[];
  contrarianOpinions: string[];
  favoriteTools: string[];
  teachingStyle?: string;
  dataOrientation?: number;

  // Social Behavior
  replyStyle?: string;
  ctaStyle?: string;
  praiseStyle?: string;
  criticismStyle?: string;
  usesEngagementBaiting: boolean;
  communityRole?: string;

  // Narrative
  storyStructure?: string;
  emotionalArc?: string;
  focusOn?: string;
  openingHooks: string[];
  signOffs: string[];

  // Lifestyle
  workHabits?: string;
  hobbies: string[];
  favoriteMedia: string[];
  familyStatusMentions?: string;
  dietaryPrefs?: string;
  travelStyle?: string;

  // Visual Style
  visualStyle?: string;
  colorPalette: string[];

  // AI Configuration
  aiInstructionStrength: string;
  aiConsistencyCheck: boolean;
  aiHallucinationBrake: string;
  aiReferenceTexts: string[];
  aiDoNotSay: string[];

  // Meta
  isActive: boolean;
  isSelected: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BigFiveTraits {
  openness?: number;
  conscientiousness?: number;
  extraversion?: number;
  agreeableness?: number;
  neuroticism?: number;
}

export interface ArchetypeMix {
  primary?: JungArchetype;
  secondary?: JungArchetype;
}

export interface WritingStyle {
  tone: string;
  vocabulary: 'simple' | 'moderate' | 'sophisticated';
  sentenceLength: 'short' | 'medium' | 'long';
  useEmojis: boolean;
  useHashtags: boolean;
  signaturePhrase?: string;
}

export interface VisualStyle {
  colorPalette: string[];
  imageStyle: 'photography' | 'illustration' | 'minimalist' | 'bold';
  preferredFormats: string[];
}

export interface PersonaPsychology {
  motivations: string[];
  fears: string[];
  values: string[];
  communicationPreferences: string[];
}

export interface GeneratePersonasRequest {
  companyId: string;
  count?: number;
  language?: string;
}

export interface SelectPersonasRequest {
  companyId: string;
  personaIds: string[];
}

export interface CreatePersonaDto {
  name: string;
  nickname?: string;
  bio?: string;
  avatarUrl?: string;

  // Identity
  jobTitlePublic?: string;
  jobTitleInternal?: string;
  age?: number;
  gender?: string;
  location?: string;
  educationLevel?: string;
  almaMater?: string;
  yearsExperience?: number;
  originStory?: string;
  currentState?: string;

  // Psychology
  archetype?: JungArchetype;
  mbti?: MBTIType;
  enneagramType?: string;
  bigFiveTraits?: BigFiveTraits;
  archetypeMix?: ArchetypeMix;
  values?: string[];
  coreValues?: string[];
  frustrations?: string[];
  petPeeves?: string[];
  motivators?: string[];
  optimismLevel?: number;
  riskTolerance?: number;

  // Writing Style
  vocabularyLevel?: string;
  sentenceStyle?: string;
  humorLevel?: number;
  formalityLevel?: number;
  complexityLevel?: string;
  sentenceLengthPref?: string;
  vocabularyType?: string;
  activePassiveRatio?: number;
  perspective?: string;
  swearWordsFrequency?: number;
  buzzwordUsage?: number;
  metaphorDensity?: number;
  usesRhetoricalQuestions?: boolean;
  usesFillers?: boolean;
  humorStyle?: string;
  culturalReferences?: string[];
  catchphrases?: string[];

  // Formatting
  signaturePhrases?: string[];
  emojiUsage?: string;
  emojiFrequency?: number;
  emojiSelectionLogic?: string;
  capitalizationStyle?: string;
  punctuationStyle?: string;
  bulletPointsUsage?: string;
  paragraphStructure?: string;
  linkPresentation?: string;
  hashtagStyle?: string;
  visualHooks?: string[];

  // Expertise
  expertiseTopics?: string[];
  contentAngles?: string[];
  primaryNiche?: string;
  secondaryTopics?: string[];
  authorityLevel?: string;
  knowledgeGaps?: string[];
  contrarianOpinions?: string[];
  favoriteTools?: string[];
  teachingStyle?: string;
  dataOrientation?: number;

  // Social Behavior
  replyStyle?: string;
  ctaStyle?: string;
  praiseStyle?: string;
  criticismStyle?: string;
  usesEngagementBaiting?: boolean;
  communityRole?: string;

  // Narrative
  storyStructure?: string;
  emotionalArc?: string;
  focusOn?: string;
  openingHooks?: string[];
  signOffs?: string[];

  // Lifestyle
  workHabits?: string;
  hobbies?: string[];
  favoriteMedia?: string[];
  familyStatusMentions?: string;
  dietaryPrefs?: string;
  travelStyle?: string;

  // Visual Style
  visualStyle?: string;
  colorPalette?: string[];

  // AI Configuration
  aiInstructionStrength?: string;
  aiConsistencyCheck?: boolean;
  aiHallucinationBrake?: string;
  aiReferenceTexts?: string[];
  aiDoNotSay?: string[];
}

export interface UpdatePersonaDto extends Partial<CreatePersonaDto> {
  status?: PersonaStatus;
  isActive?: boolean;
}

export const JUNG_ARCHETYPES: JungArchetype[] = [
  'innocent',
  'everyman',
  'hero',
  'outlaw',
  'explorer',
  'creator',
  'ruler',
  'magician',
  'lover',
  'caregiver',
  'jester',
  'sage',
];

export const MBTI_TYPES: MBTIType[] = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP',
];
