import { describe, expect, it } from "vitest";
import { analyzePricingBenchmarks, computeDistribution } from "../src/domain/benchmarks.js";

describe("domain/benchmarks", () => {
  it("computes accurate distribution statistics", () => {
    const dist = computeDistribution([100, 200, 300, 400, 500]);
    expect(dist.count).toBe(5);
    expect(dist.min).toBe(100);
    expect(dist.p25).toBe(200);
    expect(dist.median).toBe(300);
    expect(dist.mean).toBe(300);
    expect(dist.p75).toBe(400);
    expect(dist.p90).toBe(460);
    expect(dist.max).toBe(500);
  });

  it("groups multi-tier observations and classifies target seller positioning", () => {
    const report = analyzePricingBenchmarks(
      [
        { sellerUsername: "s1", tier: "basic", priceUsd: 100, deliveryDays: 2 },
        { sellerUsername: "s2", tier: "basic", priceUsd: 200, deliveryDays: 3 },
        { sellerUsername: "s3", tier: "basic", priceUsd: 300, deliveryDays: 4 },
        { sellerUsername: "s4", tier: "basic", priceUsd: 400, deliveryDays: 5 },
        { sellerUsername: "s1", tier: "standard", priceUsd: 300, deliveryDays: 5 },
        { sellerUsername: "s2", tier: "standard", priceUsd: 500, deliveryDays: 7 },
        { sellerUsername: "s3", tier: "standard", priceUsd: 700, deliveryDays: 10 },
      ],
      {
        basic: 150,
        standard: 800,
      },
    );

    expect(report.totalObservations).toBe(7);
    expect(report.uniqueSellers).toBe(4);
    expect(report.tiers).toHaveLength(2);

    const basic = report.tiers.find((t) => t.tier === "basic")!;
    expect(basic.priceUsd.median).toBe(250);
    expect(basic.sellerPosition?.positioning).toBe("below_p25");
    expect(basic.sellerPosition?.deltaFromMedianUsd).toBe(-100);

    const standard = report.tiers.find((t) => t.tier === "standard")!;
    expect(standard.priceUsd.median).toBe(500);
    expect(standard.sellerPosition?.positioning).toBe("premium_band");
    expect(standard.sellerPosition?.percentileRank).toBe(100);
  });
});
