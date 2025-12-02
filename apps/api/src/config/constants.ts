export const BRIEF_SECTION_NAMES = {
  EXECUTIVE_SUMMARY: 'Executive Summary',
  PROJECT_OVERVIEW: 'Project Overview',
  OBJECTIVES: 'Objectives',
  TARGET_AUDIENCE: 'Target Audience',
  SCOPE: 'Scope',
  DELIVERABLES: 'Deliverables',
  TIMELINE: 'Timeline',
  BUDGET: 'Budget',
  BRAND_GUIDELINES: 'Brand Guidelines',
  TECHNICAL_REQUIREMENTS: 'Technical Requirements',
  SUCCESS_METRICS: 'Success Metrics',
  COMPETITORS: 'Competitors',
  INSPIRATION: 'Inspiration',
  CONSTRAINTS: 'Constraints',
  STAKEHOLDERS: 'Stakeholders',
} as const;

export const SUBSCRIPTION_TIERS = {
  FREE: 'free',
  PRO: 'pro',
  ENTERPRISE: 'enterprise',
} as const;

export const BRIEF_STATUS = {
  DRAFT: 'draft',
  GENERATING: 'generating',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export const REFINEMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
} as const;

export const RATE_LIMITS = {
  FREE_TIER_REQUESTS: 5,
  PAID_TIER_REQUESTS: 50,
  WINDOW_MINUTES: 1,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
} as const;

export type BriefSectionName = (typeof BRIEF_SECTION_NAMES)[keyof typeof BRIEF_SECTION_NAMES];
export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[keyof typeof SUBSCRIPTION_TIERS];
export type BriefStatus = (typeof BRIEF_STATUS)[keyof typeof BRIEF_STATUS];
export type RefinementStatus = (typeof REFINEMENT_STATUS)[keyof typeof REFINEMENT_STATUS];
