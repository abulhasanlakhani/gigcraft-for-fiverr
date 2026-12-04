import type React from "react";
import { interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FrameChrome } from "../components/FrameChrome";
import fixtures from "../generated/fixtures.json";
import timings from "../generated/timings.json";
import { FONTS, PALETTE } from "../theme";

const SceneSellerProbe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topFive = fixtures.seller.topFiveOrder;

  return (
    <FrameChrome
      accent="amber"
      badgeLabel="Seller Track"
      chapterLabel="01 / Reverse Top-5 AI Search Visibility Probe"
    >
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Audit Whether AI Assistants{" "}
          <span style={{ color: PALETTE.amber }}>Surface Your Gig in the Top 5</span>
        </div>
        <div style={{ fontSize: 21, color: PALETTE.textMuted }}>
          Buyer Prompt Probe: &quot;{fixtures.seller.query}&quot;
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.05fr", gap: 30, flex: 1 }}>
        {/* Left: AI Buyer Cutoff Reality */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.amberBorder}`,
            borderRadius: 22,
            padding: "28px 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span
              style={{
                padding: "5px 12px",
                borderRadius: 999,
                backgroundColor: PALETTE.amberSoft,
                color: PALETTE.amber,
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              REVERSE DISCOVERY AUDIT
            </span>
            <div style={{ fontSize: 30, fontWeight: 800, marginTop: 14, marginBottom: 12 }}>
              Fiverr MCP Caps AI Search at 5 Sellers
            </div>
            <div style={{ fontSize: 19, color: PALETTE.textMuted, lineHeight: 1.55 }}>
              When buyers ask Claude, Copilot, or Cursor to hire talent,{" "}
              <code style={{ color: PALETTE.cyan, fontFamily: FONTS.mono }}>find_freelancers</code>{" "}
              returns at most 5 profiles per query.
            </div>
          </div>

          <div
            style={{
              padding: "20px 22px",
              borderRadius: 16,
              backgroundColor: PALETTE.bgCode,
              border: `1px solid ${PALETTE.emeraldBorder}`,
            }}
          >
            <div style={{ fontSize: 13, color: PALETTE.emerald, fontWeight: 800 }}>
              VERIFIED VISIBILITY FOR @{fixtures.seller.handle}
            </div>
            <div style={{ fontSize: 28, fontWeight: 850, marginTop: 6 }}>
              Appears in Top 5 → Rank #2 of 5
            </div>
            <div style={{ fontSize: 16, color: PALETTE.textMuted, marginTop: 4 }}>
              ★ {fixtures.seller.currentSnapshot.sellerRating} rating ·{" "}
              {fixtures.seller.currentSnapshot.sellerReviewCount} verified reviews
            </div>
          </div>
        </div>

        {/* Right: Top 5 Slots Visualization */}
        <div
          style={{
            backgroundColor: PALETTE.bgCardAlt,
            border: `1.5px solid ${PALETTE.borderStrong}`,
            borderRadius: 22,
            padding: "26px 30px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 20, fontWeight: 750, color: PALETTE.textMuted }}>
            Live AI Buyer Window (Slots #1 – #5)
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {topFive.map((handle, idx) => {
              const isSelf = handle === fixtures.seller.handle;
              const s = spring({ frame: frame - (12 + idx * 10), fps, config: { damping: 175 } });
              return (
                <div
                  key={handle}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "15px 20px",
                    borderRadius: 14,
                    backgroundColor: isSelf ? "rgba(251, 191, 36, 0.14)" : PALETTE.bgCode,
                    border: `1.5px solid ${isSelf ? PALETTE.amber : PALETTE.border}`,
                    opacity: s,
                    transform: `translateX(${interpolate(s, [0, 1], [22, 0])}px)`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span
                      style={{
                        fontFamily: FONTS.mono,
                        fontWeight: 800,
                        fontSize: 18,
                        color: isSelf ? PALETTE.amber : PALETTE.textMuted,
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <span style={{ fontSize: 20, fontWeight: 750 }}>@{handle}</span>
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 14,
                      fontWeight: 700,
                      color: isSelf ? PALETTE.amber : PALETTE.emerald,
                    }}
                  >
                    {isSelf ? "YOUR GIG (VISIBLE)" : "Peer Surfaced"}
                  </span>
                </div>
              );
            })}
          </div>
          <div style={{ fontSize: 15, color: PALETTE.coral, fontWeight: 650 }}>
            Positions #6+ are invisible to single-shot AI buyer prompts.
          </div>
        </div>
      </div>
    </FrameChrome>
  );
};

const SceneSellerQuartiles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tiers = fixtures.seller.benchmarks.tiers;
  const maxDomain = 1200;

  return (
    <FrameChrome
      accent="amber"
      badgeLabel="Pricing Math"
      chapterLabel="02 / Tier Pricing Quartile Benchmarks"
    >
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Anchor Packages With{" "}
          <span style={{ fontFamily: FONTS.mono, color: PALETTE.amber }}>
            analyze_pricing_benchmarks
          </span>
        </div>
        <div style={{ fontSize: 21, color: PALETTE.textMuted }}>
          Exact R-7 linear-interpolation quartiles (p25, Median, p75, p90) across Basic, Standard,
          and Premium tiers.
        </div>
      </div>

      <div
        style={{
          backgroundColor: PALETTE.bgCard,
          border: `1.5px solid ${PALETTE.borderStrong}`,
          borderRadius: 22,
          padding: "28px 34px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {tiers.map((t, idx) => {
            const p = spring({ frame: frame - (10 + idx * 14), fps, config: { damping: 180 } });
            const d = t.priceUsd;
            const minPct = (d.min / maxDomain) * 100 * p;
            const maxPct = (d.max / maxDomain) * 100 * p;
            const p25Pct = (d.p25 / maxDomain) * 100 * p;
            const p75Pct = (d.p75 / maxDomain) * 100 * p;
            const medPct = (d.median / maxDomain) * 100 * p;
            const sellerVal = t.sellerPosition?.sellerPriceUsd ?? d.median;
            const sellerPct = (sellerVal / maxDomain) * 100 * p;

            return (
              <div
                key={t.tier}
                style={{
                  padding: "20px 24px",
                  borderRadius: 16,
                  backgroundColor: PALETTE.bgCode,
                  border: `1px solid ${t.tier === "standard" ? PALETTE.amberBorder : PALETTE.border}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 14,
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span
                      style={{
                        fontSize: 21,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                      }}
                    >
                      {t.tier} Tier
                    </span>
                    <span
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 15,
                        color: PALETTE.textMuted,
                      }}
                    >
                      p25 ${d.p25} · Median ${d.median} · p75 ${d.p75} · p90 ${d.p90}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 16,
                      fontWeight: 800,
                      color: PALETTE.amber,
                      padding: "4px 12px",
                      borderRadius: 999,
                      backgroundColor: PALETTE.amberSoft,
                    }}
                  >
                    @{fixtures.seller.handle}: ${sellerVal} ({t.sellerPosition?.positioning})
                  </span>
                </div>

                {/* Horizontal Box & Whisker Track */}
                <div
                  style={{
                    position: "relative",
                    height: 30,
                    borderRadius: 999,
                    backgroundColor: "rgba(148, 163, 184, 0.1)",
                  }}
                >
                  {/* Min..Max Whisker */}
                  <div
                    style={{
                      position: "absolute",
                      left: `${minPct}%`,
                      width: `${Math.max(1, maxPct - minPct)}%`,
                      top: 13,
                      height: 4,
                      backgroundColor: "rgba(148, 163, 184, 0.45)",
                      borderRadius: 2,
                    }}
                  />
                  {/* Interquartile Box (p25..p75) */}
                  <div
                    style={{
                      position: "absolute",
                      left: `${p25Pct}%`,
                      width: `${Math.max(1.5, p75Pct - p25Pct)}%`,
                      top: 5,
                      height: 20,
                      borderRadius: 8,
                      backgroundColor: "rgba(56, 189, 248, 0.32)",
                      border: `1.5px solid ${PALETTE.cyan}`,
                    }}
                  />
                  {/* Median Tick */}
                  <div
                    style={{
                      position: "absolute",
                      left: `${medPct}%`,
                      top: 2,
                      width: 3,
                      height: 26,
                      backgroundColor: PALETTE.text,
                    }}
                  />
                  {/* Seller Price Marker */}
                  <div
                    style={{
                      position: "absolute",
                      left: `calc(${sellerPct}% - 9px)`,
                      top: 6,
                      width: 18,
                      height: 18,
                      borderRadius: 999,
                      backgroundColor: PALETTE.amber,
                      border: "2.5px solid #020617",
                      boxShadow: "0 0 14px rgba(251, 191, 36, 0.8)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: PALETTE.textMuted }}>
          <span>Cyan Box = Interquartile Market Band (p25–p75) · White Line = Peer Median</span>
          <span style={{ color: PALETTE.amber, fontWeight: 700 }}>
            ● Gold Marker = @{fixtures.seller.handle} Package Price
          </span>
        </div>
      </div>
    </FrameChrome>
  );
};

const SceneSellerDiff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const base = fixtures.seller.baselineSnapshot;
  const curr = fixtures.seller.currentSnapshot;
  const diff = fixtures.seller.snapshotDiff;

  const baseS = spring({ frame, fps, config: { damping: 175 } });
  const currS = spring({ frame: frame - 18, fps, config: { damping: 175 } });
  const badgeS = spring({ frame: frame - 34, fps, config: { damping: 150, stiffness: 200 } });

  return (
    <FrameChrome
      accent="amber"
      badgeLabel="Snapshot Diff"
      chapterLabel="03 / Before-and-After Rank & Velocity Verification"
    >
      <div style={{ marginBottom: 22 }}>
        <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Measure Real Progress With{" "}
          <span style={{ fontFamily: FONTS.mono, color: PALETTE.amber }}>diff_audit_snapshots</span>
        </div>
        <div style={{ fontSize: 21, color: PALETTE.textMuted }}>
          Save snapshots locally before and after refining your gig on fiverr.com — verify what
          moved the needle.
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 0.42fr 1fr", gap: 24, flex: 1 }}>
        {/* Baseline Snapshot */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.borderStrong}`,
            borderRadius: 22,
            padding: "28px 30px",
            opacity: baseS,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: PALETTE.textMuted }}>
              BASELINE SNAPSHOT ({base.capturedAt.slice(0, 10)})
            </div>
            <div style={{ fontSize: 54, fontWeight: 900, marginTop: 14 }}>
              Rank #{base.rankPosition}
            </div>
            <div style={{ fontSize: 19, color: PALETTE.textMuted, marginTop: 8 }}>
              ★ {base.sellerRating} rating · {base.sellerReviewCount} reviews
            </div>
          </div>
          <div
            style={{
              padding: "16px 18px",
              borderRadius: 14,
              backgroundColor: PALETTE.bgCode,
              fontFamily: FONTS.mono,
              fontSize: 16,
              color: PALETTE.textMuted,
            }}
          >
            Tiers: ${base.sellerBasicPriceUsd} / ${base.sellerStandardPriceUsd} / $
            {base.sellerPremiumPriceUsd}
          </div>
        </div>

        {/* Center Delta Column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            opacity: badgeS,
            transform: `scale(${interpolate(badgeS, [0, 1], [0.85, 1])})`,
          }}
        >
          <div
            style={{
              padding: "18px 24px",
              borderRadius: 20,
              backgroundColor: PALETTE.emeraldSoft,
              border: `2px solid ${PALETTE.emerald}`,
              textAlign: "center",
              width: "100%",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: PALETTE.emerald }}>RANK DELTA</div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 42,
                fontWeight: 900,
                color: PALETTE.emerald,
              }}
            >
              +{diff.rankDelta}
            </div>
          </div>

          <div
            style={{
              padding: "14px 18px",
              borderRadius: 16,
              backgroundColor: PALETTE.amberSoft,
              border: `1.5px solid ${PALETTE.amberBorder}`,
              textAlign: "center",
              width: "100%",
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, color: PALETTE.amber }}>REVIEWS</div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 28,
                fontWeight: 800,
                color: PALETTE.amber,
              }}
            >
              +{diff.reviewCountDelta}
            </div>
          </div>
        </div>

        {/* Current Snapshot */}
        <div
          style={{
            backgroundColor: PALETTE.bgCardAlt,
            border: `1.5px solid ${PALETTE.emeraldBorder}`,
            borderRadius: 22,
            padding: "28px 30px",
            opacity: currS,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: PALETTE.emerald }}>
              CURRENT SNAPSHOT ({curr.capturedAt.slice(0, 10)})
            </div>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                color: PALETTE.emerald,
                marginTop: 14,
              }}
            >
              Rank #{curr.rankPosition}
            </div>
            <div style={{ fontSize: 19, color: PALETTE.text, marginTop: 8 }}>
              ★ {curr.sellerRating}.0 rating · {curr.sellerReviewCount} reviews
            </div>
          </div>
          <div
            style={{
              padding: "16px 18px",
              borderRadius: 14,
              backgroundColor: PALETTE.bgCode,
              fontFamily: FONTS.mono,
              fontSize: 16,
              color: PALETTE.amber,
            }}
          >
            Tiers: ${curr.sellerBasicPriceUsd} / ${curr.sellerStandardPriceUsd} / $
            {curr.sellerPremiumPriceUsd}
          </div>
        </div>
      </div>
    </FrameChrome>
  );
};

export const SellerDeepDive: React.FC = () => {
  const manifest = timings["seller-deep-dive"];
  const s0 = manifest.scenes[0]!;
  const s1 = manifest.scenes[1]!;
  const s2 = manifest.scenes[2]!;

  return (
    <>
      <Sequence from={s0.startFrame} durationInFrames={s0.durationInFrames}>
        <SceneSellerProbe />
      </Sequence>
      <Sequence from={s1.startFrame} durationInFrames={s1.durationInFrames}>
        <SceneSellerQuartiles />
      </Sequence>
      <Sequence from={s2.startFrame} durationInFrames={s2.durationInFrames}>
        <SceneSellerDiff />
      </Sequence>
    </>
  );
};
