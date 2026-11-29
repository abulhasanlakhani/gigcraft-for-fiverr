import type { AffiliateAdapter } from "../affiliates/adapter.js";
import { NoopAffiliateAdapter } from "../affiliates/adapter.js";
import { sanitizeFiverrUrl, sanitizeUntrustedText } from "../security/sanitizer.js";
import {
  ScoringWeightsSchema,
  type CandidateInput,
  type ScoredCandidate,
  type ScoringRequirements,
  type SellerLevel,
} from "./types.js";

const SELLER_LEVEL_SCORE: Record<SellerLevel, number> = {
  new_seller: 45,
  level_one_seller: 68,
  level_two_seller: 84,
  top_rated_seller: 96,
  pro: 100,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/**
 * Computes a 0..100 score for rating quality with a steep drop below 4.5 stars.
 */
function scoreRating(ratingScore: number | null | undefined): number | null {
  if (ratingScore === null || ratingScore === undefined) return null;
  if (ratingScore >= 4.9) return 100;
  if (ratingScore >= 4.7) return 85 + ((ratingScore - 4.7) / 0.2) * 15;
  if (ratingScore >= 4.3) return 55 + ((ratingScore - 4.3) / 0.4) * 30;
  if (ratingScore >= 3.5) return 20 + ((ratingScore - 3.5) / 0.8) * 35;
  return clamp((ratingScore / 3.5) * 20, 0, 20);
}

/**
 * Logarithmic review-volume confidence score (0..100).
 * 0 reviews -> 10, 10 reviews -> ~52, 50 reviews -> ~76, 200+ reviews -> ~96-100.
 */
function scoreReviews(
  reviewCount: number | null | undefined,
  completedOrdersCount: number | null | undefined,
): number | null {
  const effectiveCount =
    reviewCount ?? (completedOrdersCount !== null && completedOrdersCount !== undefined
      ? Math.round(completedOrdersCount * 0.6)
      : null);
  if (effectiveCount === null || effectiveCount === undefined) return null;
  if (effectiveCount <= 0) return 10;
  const score = 10 + (Math.log10(effectiveCount + 1) / Math.log10(251)) * 90;
  return clamp(score, 10, 100);
}

/**
 * Scores price fit (0..100) against targetBudgetUsd / maxBudgetUsd, or relative
 * to peer median if no budget requirement was supplied.
 */
function scorePriceFit(
  priceUsd: number | null | undefined,
  requirements: ScoringRequirements,
  peerMedianPrice: number | null,
): number | null {
  if (priceUsd === null || priceUsd === undefined) return null;

  const target = requirements.targetBudgetUsd;
  const max = requirements.maxBudgetUsd;

  if (max !== undefined && priceUsd > max) {
    const overRatio = (priceUsd - max) / max;
    return clamp(40 - overRatio * 80, 0, 40);
  }

  if (target !== undefined) {
    if (priceUsd <= target) {
      // Slightly penalize suspiciously cheap (<30% of target) vs sweet spot (50-100%)
      const ratio = priceUsd / target;
      if (ratio < 0.3) return 75;
      return 100;
    }
    if (max !== undefined && max > target) {
      const spanRatio = (priceUsd - target) / (max - target);
      return clamp(100 - spanRatio * 45, 55, 100);
    }
    const overRatio = (priceUsd - target) / target;
    return clamp(100 - overRatio * 100, 10, 100);
  }

  if (max !== undefined) {
    const ratio = priceUsd / max;
    return clamp(100 - ratio * 20, 70, 100);
  }

  if (peerMedianPrice !== null && peerMedianPrice > 0) {
    const ratio = priceUsd / peerMedianPrice;
    if (ratio <= 1) return clamp(85 + (1 - ratio) * 15, 75, 100);
    return clamp(85 - (ratio - 1) * 50, 20, 85);
  }

  return 75;
}

function scoreDeliveryFit(
  deliveryDays: number | null | undefined,
  maxDeliveryDays: number | undefined,
): number | null {
  if (deliveryDays === null || deliveryDays === undefined) return null;
  if (maxDeliveryDays === undefined) {
    if (deliveryDays <= 3) return 100;
    if (deliveryDays <= 7) return 88;
    if (deliveryDays <= 14) return 75;
    return 60;
  }
  if (deliveryDays <= maxDeliveryDays) {
    return 100;
  }
  const overRatio = (deliveryDays - maxDeliveryDays) / maxDeliveryDays;
  return clamp(55 - overRatio * 60, 0, 55);
}

function scoreResponsiveness(responseTimeHours: number | null | undefined): number | null {
  if (responseTimeHours === null || responseTimeHours === undefined) return null;
  if (responseTimeHours <= 1) return 100;
  if (responseTimeHours <= 3) return 90;
  if (responseTimeHours <= 6) return 78;
  if (responseTimeHours <= 12) return 65;
  if (responseTimeHours <= 24) return 50;
  return 25;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2;
  }
  return sorted[mid]!;
}

/**
 * Deterministically ranks Fiverr candidates using weighted structured metrics only.
 * Untrusted text fields (oneLinerTitle, notes, displayName) are sanitized and NEVER
 * influence numeric scoring — eliminating prompt-injection score manipulation.
 */
export function scoreCandidates(
  candidates: CandidateInput[],
  requirements: ScoringRequirements = {},
  affiliateAdapter: AffiliateAdapter = new NoopAffiliateAdapter(),
): ScoredCandidate[] {
  const weights = ScoringWeightsSchema.parse(requirements.weights ?? {});
  const peerPrices = candidates
    .map((c) => c.priceUsd)
    .filter((p): p is number => typeof p === "number" && Number.isFinite(p));
  const peerMedianPrice = median(peerPrices);

  const requiredLangs = (requirements.requiredLanguages ?? []).map((l) =>
    l.trim().toLowerCase(),
  );
  const preferredCountries = (requirements.preferredCountries ?? []).map((c) =>
    c.trim().toLowerCase(),
  );
  const requiredSkills = (requirements.requiredSkills ?? []).map((s) =>
    s.trim().toLowerCase(),
  );

  const scored: ScoredCandidate[] = candidates.map((candidate) => {
    const flags: string[] = [];
    const sanitizationWarnings: string[] = [];
    const missingFields: string[] = [];

    // Sanitize untrusted display/text fields
    let cleanDisplayName: string | undefined;
    if (candidate.displayName) {
      const res = sanitizeUntrustedText(candidate.displayName, 120);
      cleanDisplayName = res.text;
      if (res.flagged) sanitizationWarnings.push(`displayName:${res.reasons.join(",")}`);
    }
    if (candidate.oneLinerTitle) {
      const res = sanitizeUntrustedText(candidate.oneLinerTitle, 300);
      if (res.flagged) sanitizationWarnings.push(`oneLinerTitle:${res.reasons.join(",")}`);
    }
    if (candidate.notes) {
      const res = sanitizeUntrustedText(candidate.notes, 1000);
      if (res.flagged) sanitizationWarnings.push(`notes:${res.reasons.join(",")}`);
    }

    const rawUrl = sanitizeFiverrUrl(candidate.url);
    const url = rawUrl ? affiliateAdapter.decorateLink(rawUrl) : undefined;
    if (candidate.url && !rawUrl) {
      sanitizationWarnings.push("url:rejected_non_fiverr_or_unsafe_url");
    }

    const ratingSub = scoreRating(candidate.ratingScore);
    if (ratingSub === null) missingFields.push("ratingScore");

    const reviewsSub = scoreReviews(
      candidate.reviewCount,
      candidate.completedOrdersCount,
    );
    if (reviewsSub === null) missingFields.push("reviewCount");

    const priceSub = scorePriceFit(candidate.priceUsd, requirements, peerMedianPrice);
    if (priceSub === null) missingFields.push("priceUsd");

    const deliverySub = scoreDeliveryFit(
      candidate.deliveryDays,
      requirements.maxDeliveryDays,
    );
    if (deliverySub === null) missingFields.push("deliveryDays");

    const levelSub =
      candidate.sellerLevel !== null && candidate.sellerLevel !== undefined
        ? SELLER_LEVEL_SCORE[candidate.sellerLevel]
        : null;
    if (levelSub === null) missingFields.push("sellerLevel");

    const respSub = scoreResponsiveness(candidate.responseTimeHours);
    if (respSub === null) missingFields.push("responseTimeHours");

    const parts: Array<{ key: keyof ScoredCandidate["breakdown"]; value: number | null; weight: number }> = [
      { key: "rating", value: ratingSub, weight: weights.rating },
      { key: "reviews", value: reviewsSub, weight: weights.reviews },
      { key: "priceFit", value: priceSub, weight: weights.priceFit },
      { key: "deliveryFit", value: deliverySub, weight: weights.deliveryFit },
      { key: "sellerLevel", value: levelSub, weight: weights.sellerLevel },
      { key: "responsiveness", value: respSub, weight: weights.responsiveness },
    ];

    // Normalize across available metrics so missing optional fields don't zero-out a valid seller,
    // while applying a small transparency penalty if >2 key metrics are missing.
    let activeWeightSum = 0;
    let weightedSum = 0;
    for (const part of parts) {
      if (part.value !== null && part.weight > 0) {
        activeWeightSum += part.weight;
        weightedSum += part.value * part.weight;
      }
    }

    let totalScore = activeWeightSum > 0 ? weightedSum / activeWeightSum : 50;

    // Requirement checks & transparent flags
    if (
      requirements.maxBudgetUsd !== undefined &&
      candidate.priceUsd !== null &&
      candidate.priceUsd !== undefined &&
      candidate.priceUsd > requirements.maxBudgetUsd
    ) {
      flags.push(`over_max_budget($${candidate.priceUsd}>$${requirements.maxBudgetUsd})`);
    }
    if (
      requirements.maxDeliveryDays !== undefined &&
      candidate.deliveryDays !== null &&
      candidate.deliveryDays !== undefined &&
      candidate.deliveryDays > requirements.maxDeliveryDays
    ) {
      flags.push(`exceeds_max_delivery(${candidate.deliveryDays}d>${requirements.maxDeliveryDays}d)`);
    }
    if (candidate.ratingScore !== null && candidate.ratingScore !== undefined && candidate.ratingScore < 4.5) {
      flags.push(`low_rating(${candidate.ratingScore})`);
    }
    if (candidate.reviewCount !== null && candidate.reviewCount !== undefined && candidate.reviewCount < 5) {
      flags.push(`low_review_volume(${candidate.reviewCount})`);
    }
    if (requiredLangs.length > 0 && candidate.languageCodes) {
      const sellerLangs = new Set(candidate.languageCodes.map((l) => l.toLowerCase()));
      const missingLangs = requiredLangs.filter((l) => !sellerLangs.has(l));
      if (missingLangs.length > 0) {
        flags.push(`missing_language(${missingLangs.join(",")})`);
        totalScore -= 8;
      }
    }
    if (preferredCountries.length > 0 && candidate.countryName) {
      const match = preferredCountries.some(
        (c) => candidate.countryName!.toLowerCase().includes(c),
      );
      if (match) {
        totalScore += 3;
      }
    }
    if (requiredSkills.length > 0 && candidate.skills) {
      const sellerSkillsText = candidate.skills.map((s) => s.toLowerCase()).join(" | ");
      const matched = requiredSkills.filter((req) => sellerSkillsText.includes(req));
      const coverage = matched.length / requiredSkills.length;
      if (coverage < 0.5) {
        flags.push(`partial_skill_match(${matched.length}/${requiredSkills.length})`);
        totalScore -= 6;
      } else if (coverage === 1) {
        totalScore += 3;
      }
    }
    if (missingFields.length >= 3) {
      flags.push(`incomplete_data(${missingFields.length}_fields_missing)`);
      totalScore -= 5;
    }

    totalScore = round2(clamp(totalScore, 0, 100));

    return {
      rank: 0,
      username: candidate.username,
      displayName: cleanDisplayName,
      url,
      totalScore,
      breakdown: {
        rating: round2(ratingSub ?? 0),
        reviews: round2(reviewsSub ?? 0),
        priceFit: round2(priceSub ?? 0),
        deliveryFit: round2(deliverySub ?? 0),
        sellerLevel: round2(levelSub ?? 0),
        responsiveness: round2(respSub ?? 0),
      },
      flags,
      sanitizationWarnings,
      missingFields,
      metrics: {
        ratingScore: candidate.ratingScore ?? null,
        reviewCount: candidate.reviewCount ?? null,
        priceUsd: candidate.priceUsd ?? null,
        deliveryDays: candidate.deliveryDays ?? null,
        sellerLevel: candidate.sellerLevel ?? null,
        responseTimeHours: candidate.responseTimeHours ?? null,
      },
    };
  });

  scored.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    const revDiff = (b.metrics.reviewCount ?? 0) - (a.metrics.reviewCount ?? 0);
    if (revDiff !== 0) return revDiff;
    return a.username.localeCompare(b.username);
  });

  return scored.map((item, idx) => ({ ...item, rank: idx + 1 }));
}
