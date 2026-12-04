import type React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTE } from "../theme";

export interface FrameChromeProps {
  accent?: "cyan" | "amber" | "dual";
  badgeLabel: string;
  chapterLabel: string;
  children: React.ReactNode;
}

export const FrameChrome: React.FC<FrameChromeProps> = ({
  accent = "cyan",
  badgeLabel,
  chapterLabel,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerSpring = spring({
    frame,
    fps,
    config: { damping: 200, stiffness: 180 },
  });

  const progressPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const glowLeft =
    accent === "amber"
      ? "rgba(251, 191, 36, 0.16)"
      : "rgba(56, 189, 248, 0.16)";
  const glowRight =
    accent === "cyan"
      ? "rgba(74, 222, 128, 0.10)"
      : "rgba(251, 191, 36, 0.14)";
  const pillColor = accent === "amber" ? PALETTE.amber : PALETTE.cyan;
  const pillBg = accent === "amber" ? PALETTE.amberSoft : PALETTE.cyanSoft;
  const pillBorder = accent === "amber" ? PALETTE.amberBorder : PALETTE.cyanBorder;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bgDeep,
        fontFamily: FONTS.sans,
        color: PALETTE.text,
        overflow: "hidden",
      }}
    >
      {/* Subtle ambient studio glows */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(920px 540px at 14% 12%, ${glowLeft}, transparent 70%), radial-gradient(860px 520px at 88% 82%, ${glowRight}, transparent 70%)`,
        }}
      />

      {/* Crisp engineering blueprint grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(148, 163, 184, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.055) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Top Studio Header Bar */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 64,
          right: 64,
          height: 54,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          opacity: headerSpring,
          transform: `translateY(${interpolate(headerSpring, [0, 1], [-12, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "linear-gradient(135deg, #0284c7 0%, #38bdf8 55%, #fbbf24 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 18,
              color: "#020617",
              boxShadow: "0 4px 16px rgba(56, 189, 248, 0.35)",
            }}
          >
            G
          </div>
          <span style={{ fontWeight: 750, fontSize: 21, letterSpacing: "-0.02em" }}>
            gigcraft-for-fiverr
          </span>
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              padding: "4px 11px",
              borderRadius: 999,
              backgroundColor: pillBg,
              border: `1px solid ${pillBorder}`,
              color: pillColor,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            {badgeLabel}
          </span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: PALETTE.textMuted,
              marginLeft: 6,
            }}
          >
            {chapterLabel}
          </span>
        </div>

        {/* Non-affiliation & ToS compliance badge */}
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: PALETTE.textMuted,
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.85)",
            border: `1px solid ${PALETTE.border}`,
          }}
        >
          Unofficial Open-Source Companion · Not Affiliated with Fiverr · Official MCP Only
        </div>
      </div>

      {/* Main Safe Stage (y: 96..926 leaves clean bottom margin for WebVTT captions) */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 64,
          right: 64,
          height: 830,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </div>

      {/* Subtle top timeline progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: "rgba(30, 41, 59, 0.7)",
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            background:
              accent === "amber"
                ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                : "linear-gradient(90deg, #0284c7, #38bdf8, #4ade80)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
