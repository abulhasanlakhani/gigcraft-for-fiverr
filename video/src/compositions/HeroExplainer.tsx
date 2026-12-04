import type React from "react";
import { interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FrameChrome } from "../components/FrameChrome";
import fixtures from "../generated/fixtures.json";
import timings from "../generated/timings.json";
import { FONTS, PALETTE } from "../theme";

const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({ frame, fps, config: { damping: 180, stiffness: 160 } });
  const leftSpring = spring({ frame: frame - 14, fps, config: { damping: 170, stiffness: 150 } });
  const rightSpring = spring({ frame: frame - 32, fps, config: { damping: 170, stiffness: 150 } });

  const painPoints = [
    "Opaque prose rankings with zero repeatable 0–100 rubric",
    "Over-budget or slow-delivery quotes slip past unnoticed",
    "Untrusted marketplace bios can carry prompt-injection text",
    "Sellers fly blind when AI search caps results at Top 5",
  ];

  const solutions = [
    { label: "Deterministic 0–100 Candidate Rubric", tag: "score_candidates", color: PALETTE.cyan },
    { label: "Competitor Tier Pricing Quartiles (p25–p90)", tag: "analyze_pricing_benchmarks", color: PALETTE.amber },
    { label: "Prompt-Injection & Formula-Safe Sanitizer", tag: "sanitizer.ts", color: PALETTE.emerald },
    { label: "Private Local Shortlists & Audit Snapshot Diffs", tag: "GIGCRAFT_DATA_DIR", color: PALETTE.violet },
  ];

  return (
    <FrameChrome
      accent="dual"
      badgeLabel="v0.2.0 · Overview"
      chapterLabel="01 / Why Companion Tools Matter"
    >
      <div
        style={{
          opacity: titleSpring,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [18, 0])}px)`,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            fontSize: 54,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1.12,
            marginBottom: 12,
          }}
        >
          Turn Raw AI Marketplace Replies Into{" "}
          <span style={{ color: PALETTE.cyan }}>Verifiable Decisions</span>
        </div>
        <div style={{ fontSize: 23, color: PALETTE.textMuted, maxWidth: 1380 }}>
          Pair Fiverr&apos;s official MCP server with local deterministic math, red-flag checks, and
          seller AI-visibility audits.
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, flex: 1 }}>
        {/* Left: Raw Chat Blind Spots */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.coralBorder}`,
            borderRadius: 22,
            padding: "30px 34px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: leftSpring,
            transform: `translateY(${interpolate(leftSpring, [0, 1], [24, 0])}px)`,
            boxShadow: "0 20px 48px rgba(0, 0, 0, 0.42)",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: PALETTE.coralSoft,
                color: PALETTE.coral,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                marginBottom: 18,
              }}
            >
              Without Companion Tooling
            </div>
            <div style={{ fontSize: 30, fontWeight: 750, marginBottom: 22 }}>
              Raw AI Chat Leaves Blind Spots
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {painPoints.map((item, idx) => {
                const rowS = spring({
                  frame: frame - (30 + idx * 14),
                  fps,
                  config: { damping: 180 },
                });
                return (
                  <div
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "14px 18px",
                      borderRadius: 14,
                      backgroundColor: "rgba(248, 113, 113, 0.06)",
                      border: "1px solid rgba(248, 113, 113, 0.18)",
                      opacity: rowS,
                      transform: `translateX(${interpolate(rowS, [0, 1], [-16, 0])}px)`,
                    }}
                  >
                    <span style={{ color: PALETTE.coral, fontWeight: 800, fontSize: 20 }}>✕</span>
                    <span style={{ fontSize: 20, color: PALETTE.text }}>{item}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              color: PALETTE.textMuted,
              padding: "12px 16px",
              borderRadius: 12,
              backgroundColor: PALETTE.bgCode,
              border: `1px solid ${PALETTE.border}`,
            }}
          >
            &quot;Here are a few freelancers...&quot; → No weights, no quartiles, no saved state
          </div>
        </div>

        {/* Right: GigCraft Deterministic Companion */}
        <div
          style={{
            backgroundColor: PALETTE.bgCardAlt,
            border: `1.5px solid ${PALETTE.cyanBorder}`,
            borderRadius: 22,
            padding: "30px 34px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: rightSpring,
            transform: `translateY(${interpolate(rightSpring, [0, 1], [24, 0])}px)`,
            boxShadow: "0 20px 48px rgba(0, 0, 0, 0.45)",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                padding: "6px 14px",
                borderRadius: 999,
                backgroundColor: PALETTE.emeraldSoft,
                color: PALETTE.emerald,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                marginBottom: 18,
              }}
            >
              Official Fiverr MCP + GigCraft Local Server
            </div>
            <div style={{ fontSize: 30, fontWeight: 750, marginBottom: 22 }}>
              Repeatable Math &amp; Private Persistence
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {solutions.map((item, idx) => {
                const rowS = spring({
                  frame: frame - (48 + idx * 14),
                  fps,
                  config: { damping: 180 },
                });
                return (
                  <div
                    key={item.tag}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 14,
                      padding: "14px 18px",
                      borderRadius: 14,
                      backgroundColor: "rgba(56, 189, 248, 0.07)",
                      border: `1px solid ${PALETTE.borderStrong}`,
                      opacity: rowS,
                      transform: `translateX(${interpolate(rowS, [0, 1], [16, 0])}px)`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ color: PALETTE.emerald, fontWeight: 800, fontSize: 20 }}>
                        ✓
                      </span>
                      <span style={{ fontSize: 20, fontWeight: 600 }}>{item.label}</span>
                    </div>
                    <span
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 14,
                        padding: "4px 10px",
                        borderRadius: 8,
                        backgroundColor: PALETTE.bgCode,
                        color: item.color,
                        border: `1px solid ${PALETTE.border}`,
                      }}
                    >
                      {item.tag}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            {["100% Local via Node.js ≥ 20", "No API Keys Needed", "Glama Rated A (6/6 Tools)"].map(
              (pill) => (
                <span
                  key={pill}
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    padding: "8px 14px",
                    borderRadius: 10,
                    backgroundColor: PALETTE.bgCode,
                    border: `1px solid ${PALETTE.borderStrong}`,
                    color: PALETTE.cyan,
                  }}
                >
                  {pill}
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    </FrameChrome>
  );
};

const SceneArchitecture: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const intro = spring({ frame, fps, config: { damping: 180 } });
  const node1 = spring({ frame: frame - 10, fps, config: { damping: 170 } });
  const node2 = spring({ frame: frame - 28, fps, config: { damping: 170 } });
  const node3 = spring({ frame: frame - 46, fps, config: { damping: 170 } });

  // Continuous 60fps packet animation cycle
  const pulseA = (frame % 110) / 110;
  const pulseB = ((frame + 55) % 110) / 110;

  return (
    <FrameChrome
      accent="cyan"
      badgeLabel="Architecture"
      chapterLabel="02 / Two-Server Companion Design (Zero Scraping)"
    >
      <div
        style={{
          opacity: intro,
          transform: `translateY(${interpolate(intro, [0, 1], [16, 0])}px)`,
          marginBottom: 24,
        }}
      >
        <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Direct Official Discovery +{" "}
          <span style={{ color: PALETTE.emerald }}>100% Local Companion Math</span>
        </div>
        <div style={{ fontSize: 22, color: PALETTE.textMuted }}>
          GigCraft never scrapes or proxies Fiverr — your AI assistant connects to both servers
          side by side.
        </div>
      </div>

      <div style={{ position: "relative", flex: 1 }}>
        {/* SVG Connection Bus */}
        <svg
          width="1792"
          height="660"
          viewBox="0 0 1792 660"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Upper Link: Client <-> Official Fiverr MCP */}
          <path
            d="M 590 250 C 760 250, 810 145, 980 145"
            fill="none"
            stroke="rgba(56, 189, 248, 0.35)"
            strokeWidth="3.5"
            strokeDasharray="8 8"
          />
          {/* Lower Link: Client <-> Local GigCraft MCP */}
          <path
            d="M 590 390 C 760 390, 810 495, 980 495"
            fill="none"
            stroke="rgba(74, 222, 128, 0.4)"
            strokeWidth="3.5"
            strokeDasharray="8 8"
          />

          {/* Animated Packet Upper */}
          <circle
            cx={interpolate(pulseA, [0, 1], [590, 980])}
            cy={interpolate(pulseA, [0, 0.5, 1], [250, 195, 145])}
            r="9"
            fill={PALETTE.cyan}
          />
          {/* Animated Packet Lower */}
          <circle
            cx={interpolate(pulseB, [0, 1], [590, 980])}
            cy={interpolate(pulseB, [0, 0.5, 1], [390, 445, 495])}
            r="9"
            fill={PALETTE.emerald}
          />

          {/* Protocol Badges on Wire */}
          <rect
            x="685"
            y="165"
            width="215"
            height="36"
            rx="18"
            fill="#020617"
            stroke={PALETTE.cyanBorder}
          />
          <text
            x="792"
            y="188"
            fill={PALETTE.cyan}
            fontSize="14"
            fontWeight="700"
            textAnchor="middle"
            fontFamily={FONTS.mono}
          >
            Streamable HTTP (Live)
          </text>

          <rect
            x="685"
            y="435"
            width="215"
            height="36"
            rx="18"
            fill="#020617"
            stroke={PALETTE.emeraldBorder}
          />
          <text
            x="792"
            y="458"
            fill={PALETTE.emerald}
            fontSize="14"
            fontWeight="700"
            textAnchor="middle"
            fontFamily={FONTS.mono}
          >
            Local stdio (Private)
          </text>
        </svg>

        {/* Left Card: AI Client + 3 Agent Skills */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 85,
            width: 590,
            height: 470,
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.borderStrong}`,
            borderRadius: 24,
            padding: "30px 32px",
            opacity: node1,
            transform: `scale(${interpolate(node1, [0, 1], [0.95, 1])})`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 24px 52px rgba(0,0,0,0.45)",
          }}
        >
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: PALETTE.violet,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              1. Workflow &amp; Client Layer
            </div>
            <div style={{ fontSize: 30, fontWeight: 800, marginBottom: 10 }}>
              Your AI Assistant + 3 Skills
            </div>
            <div style={{ fontSize: 18, color: PALETTE.textMuted, marginBottom: 22 }}>
              Portable SKILL.md playbooks orchestrate discovery, review vetting, and scoring across:
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
              {["Claude Code", "GitHub Copilot", "Antigravity", "Codex CLI", "Cursor"].map((c) => (
                <span
                  key={c}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    backgroundColor: PALETTE.bgCode,
                    border: `1px solid ${PALETTE.border}`,
                    fontSize: 15,
                    fontWeight: 650,
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              "gigcraft-talent-sourcing",
              "gigcraft-seller-audit",
              "gigcraft-brief-builder",
            ].map((skill) => (
              <div
                key={skill}
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  padding: "10px 14px",
                  borderRadius: 10,
                  backgroundColor: PALETTE.violetSoft,
                  border: "1px solid rgba(167, 139, 250, 0.35)",
                  color: "#ddd6fe",
                }}
              >
                SKILL.md → {skill}
              </div>
            ))}
          </div>
        </div>

        {/* Top Right Card: Official Fiverr Remote MCP */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 15,
            width: 812,
            height: 275,
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.cyanBorder}`,
            borderRadius: 24,
            padding: "26px 32px",
            opacity: node2,
            transform: `translateX(${interpolate(node2, [0, 1], [24, 0])}px)`,
            boxShadow: "0 20px 44px rgba(0,0,0,0.4)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: PALETTE.cyan,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              2. Live Marketplace Discovery (Operated by Fiverr)
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                padding: "4px 10px",
                borderRadius: 8,
                backgroundColor: PALETTE.bgCode,
                color: PALETTE.cyan,
              }}
            >
              https://mcp.fiverr.com/mcp
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, margin: "8px 0 8px" }}>
            Official Fiverr Remote MCP Server
          </div>
          <div style={{ fontSize: 18, color: PALETTE.textMuted, marginBottom: 18 }}>
            Public marketplace search works immediately with zero API keys, cookies, or login.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {[
              "find_freelancers",
              "get_seller_profile",
              "list_seller_gigs",
              "list_seller_reviews",
              "talk_to_mira",
            ].map((tool) => (
              <span
                key={tool}
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  padding: "7px 12px",
                  borderRadius: 8,
                  backgroundColor: PALETTE.cyanSoft,
                  border: `1px solid ${PALETTE.cyanBorder}`,
                  color: PALETTE.text,
                }}
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Right Card: Local GigCraft Companion MCP */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 330,
            width: 812,
            height: 310,
            backgroundColor: PALETTE.bgCardAlt,
            border: `1.5px solid ${PALETTE.emeraldBorder}`,
            borderRadius: 24,
            padding: "26px 32px",
            opacity: node3,
            transform: `translateX(${interpolate(node3, [0, 1], [24, 0])}px)`,
            boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: PALETTE.emerald,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}
            >
              3. Deterministic Scoring, Sanitizer &amp; Private Storage
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                padding: "4px 10px",
                borderRadius: 8,
                backgroundColor: PALETTE.bgCode,
                color: PALETTE.emerald,
              }}
            >
              npx gigcraft-for-fiverr serve
            </span>
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, margin: "8px 0 8px" }}>
            Local Companion MCP Server (6 Tools)
          </div>
          <div style={{ fontSize: 18, color: PALETTE.textMuted, marginBottom: 18 }}>
            Sanitizes untrusted HTML/text, computes exact rubric &amp; quartile math, and saves
            atomic JSON locally.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {[
              "score_candidates",
              "manage_shortlist",
              "analyze_pricing_benchmarks",
              "record_audit_snapshot",
              "diff_audit_snapshots",
              "export_report",
            ].map((tool) => (
              <span
                key={tool}
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  padding: "7px 12px",
                  borderRadius: 8,
                  backgroundColor: PALETTE.emeraldSoft,
                  border: `1px solid ${PALETTE.emeraldBorder}`,
                  color: PALETTE.text,
                }}
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </FrameChrome>
  );
};

const SceneHighlights: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const buyerS = spring({ frame: frame - 8, fps, config: { damping: 170 } });
  const sellerS = spring({ frame: frame - 36, fps, config: { damping: 170 } });

  const topBuyer = fixtures.buyer.scoredCandidates.slice(0, 3);
  const flaggedBuyer = fixtures.buyer.scoredCandidates[4]!;
  const stdBench = fixtures.seller.benchmarks.tiers.find((t) => t.tier === "standard")!;

  return (
    <FrameChrome
      accent="dual"
      badgeLabel="Dual Track"
      chapterLabel="03 / Buyer Sourcing & Seller AI-Search Audits"
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, flex: 1 }}>
        {/* Buyer Highlight Card */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.cyanBorder}`,
            borderRadius: 24,
            padding: "28px 32px",
            opacity: buyerS,
            transform: `translateY(${interpolate(buyerS, [0, 1], [24, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  backgroundColor: PALETTE.cyanSoft,
                  color: PALETTE.cyan,
                  fontSize: 13,
                  fontWeight: 800,
                  textTransform: "uppercase",
                }}
              >
                Buyer Track
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: PALETTE.textMuted }}>
                score_candidates · manage_shortlist
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 6 }}>
              Rank Vetted Talent 0–100
            </div>
            <div style={{ fontSize: 18, color: PALETTE.textMuted, marginBottom: 22 }}>
              Query: Next.js + Stripe SaaS checkout (&le;$600, &le;7d)
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {topBuyer.map((c, idx) => {
                const barP = spring({
                  frame: frame - (24 + idx * 14),
                  fps,
                  config: { damping: 180 },
                });
                return (
                  <div
                    key={c.username}
                    style={{
                      padding: "14px 18px",
                      borderRadius: 14,
                      backgroundColor: PALETTE.bgCode,
                      border: `1px solid ${idx === 0 ? PALETTE.cyanBorder : PALETTE.border}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 8,
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontWeight: 700, fontSize: 19 }}>
                        #{c.rank} @{c.username}{" "}
                        <span style={{ color: PALETTE.textMuted, fontWeight: 500, fontSize: 16 }}>
                          · ${c.metrics.priceUsd} · {c.metrics.deliveryDays}d
                        </span>
                      </span>
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontWeight: 800,
                          fontSize: 20,
                          color: PALETTE.emerald,
                        }}
                      >
                        {(c.totalScore * barP).toFixed(1)} / 100
                      </span>
                    </div>
                    <div
                      style={{
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: "rgba(148, 163, 184, 0.14)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${c.totalScore * barP}%`,
                          height: "100%",
                          borderRadius: 999,
                          background: "linear-gradient(90deg, #0284c7, #38bdf8, #4ade80)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Red flag row */}
              <div
                style={{
                  padding: "12px 18px",
                  borderRadius: 14,
                  backgroundColor: PALETTE.coralSoft,
                  border: `1px solid ${PALETTE.coralBorder}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 17, color: PALETTE.coral }}>
                  @{flaggedBuyer.username} ({flaggedBuyer.totalScore})
                </span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 13, color: PALETTE.coral }}>
                  {flaggedBuyer.flags.slice(0, 2).join(" · ")}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              backgroundColor: "rgba(74, 222, 128, 0.08)",
              border: `1px solid ${PALETTE.emeraldBorder}`,
              fontSize: 16,
              fontWeight: 600,
              color: PALETTE.emerald,
            }}
          >
            ✓ Saved top 3 to shortlist stripe-checkout-v1 · Formula-safe Markdown &amp; CSV ready
          </div>
        </div>

        {/* Seller Highlight Card */}
        <div
          style={{
            backgroundColor: PALETTE.bgCard,
            border: `1.5px solid ${PALETTE.amberBorder}`,
            borderRadius: 24,
            padding: "28px 32px",
            opacity: sellerS,
            transform: `translateY(${interpolate(sellerS, [0, 1], [24, 0])}px)`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  backgroundColor: PALETTE.amberSoft,
                  color: PALETTE.amber,
                  fontSize: 13,
                  fontWeight: 800,
                  textTransform: "uppercase",
                }}
              >
                Seller Track
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: PALETTE.textMuted }}>
                analyze_pricing_benchmarks · diff_audit_snapshots
              </span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 6 }}>
              Audit Top-5 AI Visibility &amp; Tiers
            </div>
            <div style={{ fontSize: 18, color: PALETTE.textMuted, marginBottom: 22 }}>
              Seller @{fixtures.seller.handle} · &quot;{fixtures.seller.query}&quot;
            </div>

            {/* Quartile Box Card */}
            <div
              style={{
                padding: "20px 22px",
                borderRadius: 16,
                backgroundColor: PALETTE.bgCode,
                border: `1px solid ${PALETTE.borderStrong}`,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 14,
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                <span>Standard Tier Quartiles (USD)</span>
                <span style={{ color: PALETTE.amber, fontFamily: FONTS.mono }}>
                  @{fixtures.seller.handle}: ${stdBench.sellerPosition?.sellerPriceUsd} (value_band)
                </span>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 12,
                }}
              >
                {[
                  { label: "p25", val: stdBench.priceUsd.p25 },
                  { label: "Median", val: stdBench.priceUsd.median },
                  { label: "p75", val: stdBench.priceUsd.p75 },
                  { label: "p90", val: stdBench.priceUsd.p90 },
                ].map((q) => (
                  <div
                    key={q.label}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 12,
                      backgroundColor: PALETTE.bgCardAlt,
                      border: `1px solid ${PALETTE.border}`,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: 13, color: PALETTE.textMuted, fontWeight: 700 }}>
                      {q.label}
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 24,
                        fontWeight: 800,
                        color: PALETTE.amber,
                        marginTop: 4,
                      }}
                    >
                      ${q.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Snapshot Diff Highlight */}
            <div
              style={{
                padding: "22px 24px",
                borderRadius: 16,
                backgroundColor: "rgba(251, 191, 36, 0.07)",
                border: `1px solid ${PALETTE.amberBorder}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: 14, color: PALETTE.amber, fontWeight: 700 }}>
                  SNAPSHOT DIFF VERIFIED
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>
                  Top-5 AI Rank #4 → #2
                </div>
                <div style={{ fontSize: 16, color: PALETTE.textMuted, marginTop: 4 }}>
                  +{fixtures.seller.snapshotDiff.reviewCountDelta} new reviews · Standard tier
                  aligned at $390
                </div>
              </div>
              <div
                style={{
                  padding: "12px 20px",
                  borderRadius: 16,
                  backgroundColor: PALETTE.emeraldSoft,
                  border: `1px solid ${PALETTE.emeraldBorder}`,
                  color: PALETTE.emerald,
                  fontFamily: FONTS.mono,
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                +2 Ranks
              </div>
            </div>
          </div>

          <div
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              backgroundColor: "rgba(251, 191, 36, 0.08)",
              border: `1px solid ${PALETTE.amberBorder}`,
              fontSize: 16,
              fontWeight: 600,
              color: PALETTE.amber,
            }}
          >
            ✓ Zero competitor copy stored · 100% original gig optimization guidance
          </div>
        </div>
      </div>
    </FrameChrome>
  );
};

const SceneSetup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardS = spring({ frame, fps, config: { damping: 175 } });
  const clients = [
    { id: "claude", label: "Claude Code", harness: "claude", files: ".mcp.json + .claude/skills/*" },
    { id: "antigravity", label: "Antigravity", harness: "antigravity", files: "mcp_config.json + .agents/skills/*" },
    { id: "copilot", label: "GitHub Copilot", harness: "copilot", files: ".mcp.json + .agents/skills/*" },
    { id: "codex", label: "OpenAI Codex CLI", harness: "codex", files: ".codex/config.toml + .agents/skills/*" },
    { id: "cursor", label: "Cursor", harness: "claude", files: ".cursor/mcp.json + .agents/skills/*" },
  ];
  const activeIdx = Math.min(clients.length - 1, Math.floor(frame / 95));
  const activeClient = clients[activeIdx]!;

  const cliText = `npx -y gigcraft-for-fiverr setup --harness ${activeClient.harness} --scope workspace --with-skills`;
  const typedChars = Math.min(cliText.length, Math.floor(frame * 1.6));

  return (
    <FrameChrome
      accent="cyan"
      badgeLabel="Quick Start"
      chapterLabel="04 / One-Command Interactive Setup"
    >
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 50, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 8 }}>
          Ready in One Command Across{" "}
          <span style={{ color: PALETTE.cyan }}>Every Major AI Client</span>
        </div>
        <div style={{ fontSize: 22, color: PALETTE.textMuted }}>
          Requires Node.js &ge; 20 · Zero API keys · Interactive Setup &amp; Prompt Builder right on
          this page.
        </div>
      </div>

      <div
        style={{
          backgroundColor: PALETTE.bgCard,
          border: `1.5px solid ${PALETTE.borderStrong}`,
          borderRadius: 24,
          padding: "30px 36px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: cardS,
          transform: `translateY(${interpolate(cardS, [0, 1], [20, 0])}px)`,
          boxShadow: "0 24px 56px rgba(0,0,0,0.5)",
        }}
      >
        {/* Interactive Segmented Selector Replica */}
        <div>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: PALETTE.textMuted,
              marginBottom: 12,
            }}
          >
            Interactive Setup &amp; Prompt Builder — Choose Your AI Client
          </div>
          <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
            {clients.map((c, idx) => {
              const active = idx === activeIdx;
              return (
                <div
                  key={c.id}
                  style={{
                    padding: "12px 22px",
                    borderRadius: 12,
                    fontWeight: 700,
                    fontSize: 18,
                    backgroundColor: active ? PALETTE.cyanSoft : PALETTE.bgCode,
                    border: `1.5px solid ${active ? PALETTE.cyan : PALETTE.border}`,
                    color: active ? PALETTE.cyan : PALETTE.textMuted,
                  }}
                >
                  {c.label}
                </div>
              );
            })}
          </div>

          {/* Terminal Command Box */}
          <div
            style={{
              backgroundColor: PALETTE.bgCode,
              border: `1.5px solid ${PALETTE.cyanBorder}`,
              borderRadius: 18,
              padding: "24px 28px",
              marginBottom: 22,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
                color: PALETTE.textMuted,
                marginBottom: 12,
                fontWeight: 600,
              }}
            >
              <span>Terminal — Target: {activeClient.files}</span>
              <span style={{ color: PALETTE.emerald }}>--dry-run supported</span>
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 23,
                color: PALETTE.text,
                fontWeight: 600,
              }}
            >
              <span style={{ color: PALETTE.emerald }}>$ </span>
              {cliText.slice(0, typedChars)}
            </div>
          </div>
        </div>

        {/* Connected Verification Footer */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18 }}>
          {[
            {
              title: "Official Fiverr MCP",
              detail: "https://mcp.fiverr.com/mcp",
              color: PALETTE.cyan,
            },
            {
              title: "Local GigCraft Server",
              detail: "6 deterministic stdio tools",
              color: PALETTE.emerald,
            },
            {
              title: "3 Portable Agent Skills",
              detail: "Sourcing · Audit · Brief Builder",
              color: PALETTE.amber,
            },
          ].map((item) => (
            <div
              key={item.title}
              style={{
                padding: "16px 20px",
                borderRadius: 14,
                backgroundColor: PALETTE.bgCardAlt,
                border: `1px solid ${PALETTE.borderStrong}`,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 750, color: item.color }}>
                ✓ {item.title}
              </div>
              <div
                style={{
                  fontSize: 15,
                  color: PALETTE.textMuted,
                  fontFamily: FONTS.mono,
                  marginTop: 4,
                }}
              >
                {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </FrameChrome>
  );
};

export const HeroExplainer: React.FC = () => {
  const manifest = timings["hero-explainer"];
  const s0 = manifest.scenes[0]!;
  const s1 = manifest.scenes[1]!;
  const s2 = manifest.scenes[2]!;
  const s3 = manifest.scenes[3]!;

  return (
    <>
      <Sequence from={s0.startFrame} durationInFrames={s0.durationInFrames}>
        <SceneProblem />
      </Sequence>
      <Sequence from={s1.startFrame} durationInFrames={s1.durationInFrames}>
        <SceneArchitecture />
      </Sequence>
      <Sequence from={s2.startFrame} durationInFrames={s2.durationInFrames}>
        <SceneHighlights />
      </Sequence>
      <Sequence from={s3.startFrame} durationInFrames={s3.durationInFrames}>
        <SceneSetup />
      </Sequence>
    </>
  );
};
