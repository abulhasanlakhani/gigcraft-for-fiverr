import { z } from "zod";

/**
 * Matches exact seller_level enum verified on https://mcp.fiverr.com/mcp
 * plus "new_seller" and "pro" for completeness when vetting sellers.
 */
export const SellerLevelSchema = z.enum([
  "new_seller",
  "level_one_seller",
  "level_two_seller",
  "top_rated_seller",
  "pro",
]);
export type SellerLevel = z.infer<typeof SellerLevelSchema>;

export const ShortlistStatusSchema = z.enum(["shortlisted", "contacted", "hired", "rejected"]);
export type ShortlistStatus = z.infer<typeof ShortlistStatusSchema>;

const RESERVED_OBJECT_KEYS: ReadonlySet<string> = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

export function isSafeObjectKey(key: string): boolean {
  const trimmed = key.trim();
  return trimmed.length > 0 && !RESERVED_OBJECT_KEYS.has(trimmed.toLowerCase());
}

export const SafeProjectIdSchema = z.string().trim().min(1).max(80).refine(isSafeObjectKey, {
  message: "Invalid projectId: reserved object property name is not allowed.",
});

export const CandidateInputSchema = z.object({
  username: z.string().min(1).max(64),
  displayName: z.string().max(120).optional(),
  url: z.string().url().optional(),
  oneLinerTitle: z.string().max(300).optional(),
  ratingScore: z.number().min(0).max(5).nullable().optional(),
  reviewCount: z.number().int().min(0).nullable().optional(),
  completedOrdersCount: z.number().int().min(0).nullable().optional(),
  responseTimeHours: z.number().min(0).nullable().optional(),
  sellerLevel: SellerLevelSchema.nullable().optional(),
  priceUsd: z.number().min(0).nullable().optional(),
  deliveryDays: z.number().int().min(1).nullable().optional(),
  countryName: z.string().max(80).optional(),
  languageCodes: z.array(z.string().min(2).max(10)).optional(),
  skills: z.array(z.string().max(80)).optional(),
  notes: z.string().max(1000).optional(),
});
export type CandidateInput = z.infer<typeof CandidateInputSchema>;

export const ScoringWeightsSchema = z.object({
  rating: z.number().min(0).default(0.25),
  reviews: z.number().min(0).default(0.2),
  priceFit: z.number().min(0).default(0.2),
  deliveryFit: z.number().min(0).default(0.15),
  sellerLevel: z.number().min(0).default(0.1),
  responsiveness: z.number().min(0).default(0.1),
});
export type ScoringWeights = z.infer<typeof ScoringWeightsSchema>;

export const ScoringRequirementsSchema = z.object({
  targetBudgetUsd: z.number().positive().optional(),
  maxBudgetUsd: z.number().positive().optional(),
  maxDeliveryDays: z.number().int().positive().optional(),
  requiredLanguages: z.array(z.string().min(2).max(10)).optional(),
  preferredCountries: z.array(z.string().min(2).max(80)).optional(),
  requiredSkills: z.array(z.string().min(1).max(80)).optional(),
  weights: ScoringWeightsSchema.optional(),
});
export type ScoringRequirements = z.infer<typeof ScoringRequirementsSchema>;

export interface ScoredCandidate {
  rank: number;
  username: string;
  displayName?: string;
  url?: string;
  totalScore: number; // 0..100
  breakdown: {
    rating: number;
    reviews: number;
    priceFit: number;
    deliveryFit: number;
    sellerLevel: number;
    responsiveness: number;
  };
  flags: string[];
  sanitizationWarnings: string[];
  missingFields: string[];
  metrics: {
    ratingScore: number | null;
    reviewCount: number | null;
    priceUsd: number | null;
    deliveryDays: number | null;
    sellerLevel: SellerLevel | null;
    responseTimeHours: number | null;
  };
}

export const ShortlistEntrySchema = z.object({
  projectId: SafeProjectIdSchema,
  username: z.string().min(1).max(64),
  displayName: z.string().max(120).optional(),
  url: z.string().url().optional(),
  status: ShortlistStatusSchema.default("shortlisted"),
  score: z.number().min(0).max(100).nullable().optional(),
  quotedPriceUsd: z.number().min(0).nullable().optional(),
  deliveryDays: z.number().int().min(1).nullable().optional(),
  sellerLevel: SellerLevelSchema.nullable().optional(),
  ratingScore: z.number().min(0).max(5).nullable().optional(),
  reviewCount: z.number().int().min(0).nullable().optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string().max(40)).default([]),
  sanitizationWarnings: z.array(z.string()).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ShortlistEntry = z.infer<typeof ShortlistEntrySchema>;

export const GigTierPricingSchema = z.object({
  sellerUsername: z.string().min(1).max(64),
  gigTitle: z.string().max(240).optional(),
  tier: z.enum(["basic", "standard", "premium", "single"]).default("basic"),
  priceUsd: z.number().min(0),
  deliveryDays: z.number().int().min(1).optional(),
  revisions: z.number().int().min(0).nullable().optional(),
  sellerLevel: SellerLevelSchema.nullable().optional(),
});
export type GigTierPricing = z.infer<typeof GigTierPricingSchema>;

export const SellerAuditSnapshotSchema = z.object({
  id: z.string().min(1).max(80),
  sellerUsername: z.string().min(1).max(64),
  query: z.string().min(1).max(300),
  capturedAt: z.string(),
  appearedInTopResults: z.boolean(),
  rankPosition: z.number().int().min(1).max(50).nullable(),
  totalReturnedSellers: z.number().int().min(0),
  sellerRating: z.number().min(0).max(5).nullable().optional(),
  sellerReviewCount: z.number().int().min(0).nullable().optional(),
  sellerBasicPriceUsd: z.number().min(0).nullable().optional(),
  sellerStandardPriceUsd: z.number().min(0).nullable().optional(),
  sellerPremiumPriceUsd: z.number().min(0).nullable().optional(),
  competitorUsernames: z.array(z.string().min(1).max(64)).default([]),
  competitorMedianBasicUsd: z.number().min(0).nullable().optional(),
  competitorMedianStandardUsd: z.number().min(0).nullable().optional(),
  competitorMedianPremiumUsd: z.number().min(0).nullable().optional(),
  notes: z.string().max(1000).optional(),
  sanitizationWarnings: z.array(z.string()).default([]),
});
export type SellerAuditSnapshot = z.infer<typeof SellerAuditSnapshotSchema>;

export const StoreDataSchema = z.object({
  schemaVersion: z.literal(1).default(1),
  shortlists: z.record(SafeProjectIdSchema, z.array(ShortlistEntrySchema)).default({}),
  auditSnapshots: z.array(SellerAuditSnapshotSchema).default([]),
});
export type StoreData = z.infer<typeof StoreDataSchema>;
