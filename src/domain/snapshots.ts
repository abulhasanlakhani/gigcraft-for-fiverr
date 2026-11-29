import type { SellerAuditSnapshot } from "./types.js";

export interface AuditSnapshotDiff {
  sellerUsername: string;
  query: string;
  baselineId: string;
  currentId: string;
  baselineCapturedAt: string;
  currentCapturedAt: string;
  visibilityChange: "gained_visibility" | "lost_visibility" | "maintained_visible" | "still_absent";
  rankDelta: number | null; // Positive means improved rank (e.g. #4 -> #2 is +2)
  ratingDelta: number | null;
  reviewCountDelta: number | null;
  priceDeltasUsd: {
    basic: number | null;
    standard: number | null;
    premium: number | null;
  };
  competitorTurnover: {
    entered: string[];
    exited: string[];
    retained: string[];
  };
  summary: string;
}

function deltaOrNull(current: number | null | undefined, base: number | null | undefined): number | null {
  if (
    current === null ||
    current === undefined ||
    base === null ||
    base === undefined
  ) {
    return null;
  }
  return Math.round((current - base) * 100) / 100;
}

/**
 * Compares two SellerAuditSnapshots to track AI-discoverability changes,
 * rank movements, pricing shifts, and competitor churn over time.
 */
export function diffAuditSnapshots(
  baseline: SellerAuditSnapshot,
  current: SellerAuditSnapshot,
): AuditSnapshotDiff {
  let visibilityChange: AuditSnapshotDiff["visibilityChange"];
  if (!baseline.appearedInTopResults && current.appearedInTopResults) {
    visibilityChange = "gained_visibility";
  } else if (baseline.appearedInTopResults && !current.appearedInTopResults) {
    visibilityChange = "lost_visibility";
  } else if (baseline.appearedInTopResults && current.appearedInTopResults) {
    visibilityChange = "maintained_visible";
  } else {
    visibilityChange = "still_absent";
  }

  // Positive rankDelta = improved position (lower rank number is better)
  const rankDelta =
    baseline.rankPosition !== null && current.rankPosition !== null
      ? baseline.rankPosition - current.rankPosition
      : null;

  const baseSet = new Set(baseline.competitorUsernames.map((u) => u.toLowerCase()));
  const currSet = new Set(current.competitorUsernames.map((u) => u.toLowerCase()));

  const entered = current.competitorUsernames.filter((u) => !baseSet.has(u.toLowerCase()));
  const exited = baseline.competitorUsernames.filter((u) => !currSet.has(u.toLowerCase()));
  const retained = current.competitorUsernames.filter((u) => baseSet.has(u.toLowerCase()));

  const parts: string[] = [];
  if (visibilityChange === "gained_visibility") {
    parts.push(`Entered top AI results at rank #${current.rankPosition ?? "?"}`);
  } else if (visibilityChange === "lost_visibility") {
    parts.push(`Dropped out of top AI results (was rank #${baseline.rankPosition ?? "?"})`);
  } else if (visibilityChange === "maintained_visible") {
    if (rankDelta !== null && rankDelta > 0) {
      parts.push(`Improved rank by +${rankDelta} (#${baseline.rankPosition} -> #${current.rankPosition})`);
    } else if (rankDelta !== null && rankDelta < 0) {
      parts.push(`Dropped rank by ${rankDelta} (#${baseline.rankPosition} -> #${current.rankPosition})`);
    } else {
      parts.push(`Held steady at rank #${current.rankPosition ?? "?"}`);
    }
  } else {
    parts.push("Not appearing in top AI results in either snapshot");
  }

  const revDelta = deltaOrNull(current.sellerReviewCount, baseline.sellerReviewCount);
  if (revDelta !== null && revDelta !== 0) {
    parts.push(`reviews ${revDelta > 0 ? `+${revDelta}` : revDelta}`);
  }

  return {
    sellerUsername: current.sellerUsername,
    query: current.query,
    baselineId: baseline.id,
    currentId: current.id,
    baselineCapturedAt: baseline.capturedAt,
    currentCapturedAt: current.capturedAt,
    visibilityChange,
    rankDelta,
    ratingDelta: deltaOrNull(current.sellerRating, baseline.sellerRating),
    reviewCountDelta: revDelta,
    priceDeltasUsd: {
      basic: deltaOrNull(current.sellerBasicPriceUsd, baseline.sellerBasicPriceUsd),
      standard: deltaOrNull(current.sellerStandardPriceUsd, baseline.sellerStandardPriceUsd),
      premium: deltaOrNull(current.sellerPremiumPriceUsd, baseline.sellerPremiumPriceUsd),
    },
    competitorTurnover: {
      entered,
      exited,
      retained,
    },
    summary: parts.join("; "),
  };
}
