import type React from "react";
import { AbsoluteFill } from "remotion";
import { FONTS, PALETTE } from "../theme";

export const OgCard: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bgDeep,
        color: PALETTE.text,
        fontFamily: FONTS.sans,
        padding: "44px 54px 36px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        borderTop: `6px solid ${PALETTE.cyan}`,
      }}
    >
      {/* Header Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width="42" height="42" viewBox="0 0 64 64">
            <rect
              width="64"
              height="64"
              rx="14"
              fill={PALETTE.bgCard}
              stroke={PALETTE.cyanBorder}
              strokeWidth="2"
            />
            <path d="M20 22h24v6H26v8h14v6H26v8h-6V22z" fill={PALETTE.cyan} />
            <circle cx="44" cy="44" r="6" fill={PALETTE.amber} />
          </svg>
          <span
            style={{
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: PALETTE.text,
            }}
          >
            gigcraft-for-fiverr
          </span>
        </div>

        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            padding: "7px 16px",
            borderRadius: 999,
            backgroundColor: PALETTE.bgCard,
            border: `1px solid ${PALETTE.borderStrong}`,
            color: PALETTE.cyan,
            letterSpacing: "0.02em",
          }}
        >
          100% Local MCP + 3 Agent Skills · MIT
        </div>
      </div>

      {/* Headline & Subhead */}
      <div style={{ marginTop: 6 }}>
        <div
          style={{
            fontSize: 46,
            fontWeight: 800,
            lineHeight: 1.14,
            letterSpacing: "-0.03em",
            color: PALETTE.text,
            maxWidth: 1060,
          }}
        >
          Hire Smarter on Fiverr — or Audit How AI Ranks Your Gigs
        </div>
        <div
          style={{
            marginTop: 12,
            fontSize: 21,
            lineHeight: 1.42,
            color: PALETTE.textMuted,
            maxWidth: 1020,
          }}
        >
          Paired with Fiverr&apos;s official MCP server for deterministic 0–100 candidate scoring,
          competitor tier pricing quartiles, and local shortlists.
        </div>
      </div>

      {/* Two-Track Sample Proof Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 22,
          marginTop: 8,
        }}
      >
        {/* Buyer Mini Matrix */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1px solid ${PALETTE.cyanBorder}`,
            borderTop: `4px solid ${PALETTE.cyan}`,
            borderRadius: 16,
            padding: "18px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: PALETTE.cyan,
              }}
            >
              For Buyers · Candidate Scorecard
            </span>
            <span style={{ fontSize: 13, fontFamily: FONTS.mono, color: PALETTE.textMuted }}>
              score_candidates
            </span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 12px",
              borderRadius: 10,
              backgroundColor: PALETTE.bgCardAlt,
              fontFamily: FONTS.mono,
              fontSize: 15,
            }}
          >
            <span style={{ color: PALETTE.text, fontWeight: 700 }}>#1 @alex_nextjs</span>
            <span style={{ color: PALETTE.textMuted }}>$480 · 5d · 5.0★</span>
            <span style={{ color: PALETTE.emerald, fontWeight: 800 }}>100 / 100</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 12px",
              borderRadius: 10,
              backgroundColor: PALETTE.bgCardAlt,
              fontFamily: FONTS.mono,
              fontSize: 15,
            }}
          >
            <span style={{ color: PALETTE.text, fontWeight: 700 }}>#2 @maya_stripe</span>
            <span style={{ color: PALETTE.textMuted }}>$540 · 6d · 4.9★</span>
            <span style={{ color: PALETTE.cyan, fontWeight: 800 }}>94.2 / 100</span>
          </div>
        </div>

        {/* Seller Mini Audit */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1px solid ${PALETTE.amberBorder}`,
            borderTop: `4px solid ${PALETTE.amber}`,
            borderRadius: 16,
            padding: "18px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: PALETTE.amber,
              }}
            >
              For Sellers · AI Visibility &amp; Pricing
            </span>
            <span style={{ fontSize: 13, fontFamily: FONTS.mono, color: PALETTE.textMuted }}>
              analyze_pricing_benchmarks
            </span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 12px",
              borderRadius: 10,
              backgroundColor: PALETTE.bgCardAlt,
              fontFamily: FONTS.mono,
              fontSize: 15,
            }}
          >
            <span style={{ color: PALETTE.text, fontWeight: 700 }}>Top-5 AI Search</span>
            <span style={{ color: PALETTE.textMuted }}>@nordic_saas</span>
            <span style={{ color: PALETTE.emerald, fontWeight: 800 }}>#4 → #2 (+2)</span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 12px",
              borderRadius: 10,
              backgroundColor: PALETTE.bgCardAlt,
              fontFamily: FONTS.mono,
              fontSize: 15,
            }}
          >
            <span style={{ color: PALETTE.text, fontWeight: 700 }}>Standard Tier</span>
            <span style={{ color: PALETTE.textMuted }}>p25 $390 · Med $420</span>
            <span style={{ color: PALETTE.amber, fontWeight: 800 }}>Value Band</span>
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1px solid ${PALETTE.border}`,
          paddingTop: 14,
          fontSize: 14,
          color: PALETTE.textMuted,
        }}
      >
        <span style={{ fontWeight: 600, color: PALETTE.text }}>
          Claude · GitHub Copilot · Antigravity · OpenAI Codex · Cursor
        </span>
        <span>
          Independent &amp; unofficial — not affiliated with Fiverr International Ltd.
        </span>
      </div>
    </AbsoluteFill>
  );
};
