import type { GigTierPricing } from "./types.js";

export interface NumericDistribution {
  count: number;
  min: number;
  p25: number;
  median: number;
  mean: number;
  p75: number;
  p90: number;
  max: number;
}

export interface TierBenchmark {
  tier: GigTierPricing["tier"];
  sampleSize: number;
  priceUsd: NumericDistribution;
  deliveryDays: NumericDistribution | null;
  sellerPosition?: {
    sellerPriceUsd: number;
    percentileRank: number; // 0..100
    deltaFromMedianUsd: number;
    deltaFromMedianPct: number | null;
    positioning: "below_p25" | "value_band" | "above_median" | "premium_band";
  };
}

export interface PricingBenchmarkReport {
  totalObservations: number;
  uniqueSellers: number;
  tiers: TierBenchmark[];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Linear-interpolation percentile (R-7 / Excel PERCENTILE.INC method).
 */
export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0]!;
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  return sorted[lower]! * (1 - weight) + sorted[upper]! * weight;
}

export function computeDistribution(values: number[]): NumericDistribution {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  return {
    count: sorted.length,
    min: round2(sorted[0]!),
    p25: round2(percentile(sorted, 25)),
    median: round2(percentile(sorted, 50)),
    mean: round2(sum / sorted.length),
    p75: round2(percentile(sorted, 75)),
    p90: round2(percentile(sorted, 90)),
    max: round2(sorted[sorted.length - 1]!),
  };
}

/**
 * Computes deterministic tier-by-tier competitor pricing and delivery benchmarks,
 * plus optional positioning analysis for a target seller's own tier prices.
 */
export function analyzePricingBenchmarks(
  observations: GigTierPricing[],
  targetSellerPrices?: Partial<Record<GigTierPricing["tier"], number>>,
): PricingBenchmarkReport {
  const uniqueSellers = new Set(observations.map((o) => o.sellerUsername.toLowerCase())).size;
  const byTier = new Map<GigTierPricing["tier"], GigTierPricing[]>();

  for (const obs of observations) {
    const arr = byTier.get(obs.tier) ?? [];
    arr.push(obs);
    byTier.set(obs.tier, arr);
  }

  const tierOrder: Array<GigTierPricing["tier"]> = ["basic", "standard", "premium", "single"];
  const tiers: TierBenchmark[] = [];

  for (const tier of tierOrder) {
    const list = byTier.get(tier);
    if (!list || list.length === 0) continue;

    const prices = list.map((o) => o.priceUsd);
    const deliveries = list
      .map((o) => o.deliveryDays)
      .filter((d): d is number => typeof d === "number" && Number.isFinite(d));

    const priceDist = computeDistribution(prices);
    const deliveryDist = deliveries.length > 0 ? computeDistribution(deliveries) : null;

    let sellerPosition: TierBenchmark["sellerPosition"];
    const sellerPrice = targetSellerPrices?.[tier];
    if (sellerPrice !== undefined && Number.isFinite(sellerPrice)) {
      const belowOrEqual = prices.filter((p) => p <= sellerPrice).length;
      const percentileRank = round2((belowOrEqual / prices.length) * 100);
      const deltaFromMedianUsd = round2(sellerPrice - priceDist.median);
      const deltaFromMedianPct =
        priceDist.median > 0
          ? round2(((sellerPrice - priceDist.median) / priceDist.median) * 100)
          : null;

      let positioning: NonNullable<TierBenchmark["sellerPosition"]>["positioning"];
      if (sellerPrice < priceDist.p25) {
        positioning = "below_p25";
      } else if (sellerPrice <= priceDist.median) {
        positioning = "value_band";
      } else if (sellerPrice <= priceDist.p75) {
        positioning = "above_median";
      } else {
        positioning = "premium_band";
      }

      sellerPosition = {
        sellerPriceUsd: round2(sellerPrice),
        percentileRank,
        deltaFromMedianUsd,
        deltaFromMedianPct,
        positioning,
      };
    }

    tiers.push({
      tier,
      sampleSize: list.length,
      priceUsd: priceDist,
      deliveryDays: deliveryDist,
      sellerPosition,
    });
  }

  return {
    totalObservations: observations.length,
    uniqueSellers,
    tiers,
  };
}
