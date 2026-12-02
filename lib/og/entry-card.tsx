/**
 * The share card rendered for every entry and category page.
 *
 * Laid out like the site itself: warm paper, a measure framed by dashed
 * guides, the title in Exo 2, and a monospaced metadata line. The card names
 * where the note lives in the archive (its category trail) before the title,
 * so a link pasted into a chat says what kind of note it is at a glance.
 *
 * Notable: Satori supports a subset of CSS. Every element with more than one
 * child must declare `display: flex`, and text is clamped with `lineClamp`
 * rather than a measured fit, so long titles step down in size first.
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og/fonts";
import { OG_SIZE } from "@/lib/og/size";
import { siteConfig } from "@/lib/site-config";

/** Light-theme tokens from globals.css, resolved to sRGB for Satori. */
const color = {
  paper: "#FBF8EE",
  ink: "#14100B",
  muted: "#7A7262",
  rule: "#DED7C3",
  teal: "#00786F",
  tealSoft: "#96CAC3",
};

const markSrc = readFile(
  join(process.cwd(), "public/assets/brand/stash-mark-light.svg"),
  "base64",
).then((data) => `data:image/svg+xml;base64,${data}`);

/** The three folders of the mark, as paths in its 154×116 viewBox. */
const FOLDERS = [
  "M42 7Q42 0 49 0L76.5 0Q80 0 82.22 2.71L86.78 8.29Q89 11 92.5 11L133 11Q142 11 142 20L142 62Q142 72 132 72L52 72Q42 72 42 62Z",
  "M21 23Q21 16 28 16L55.5 16Q59 16 61.22 18.71L65.78 24.29Q68 27 71.5 27L112 27Q121 27 121 36L121 78Q121 88 111 88L31 88Q21 88 21 78Z",
  "M0 39Q0 32 7 32L34.5 32Q38 32 40.22 34.71L44.78 40.29Q47 43 50.5 43L91 43Q100 43 100 52L100 94Q100 104 90 104L10 104Q0 104 0 94Z",
];

const outlineMark = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 154 116" width="330" height="248">${FOLDERS.map(
    (d, i) =>
      `<path d="${d}" fill="${color.paper}" stroke="${color.tealSoft}" stroke-width="1.1" stroke-opacity="${0.45 + i * 0.25}"/>`,
  ).join("")}</svg>`,
).toString("base64")}`;

const GUIDE_X = 72;

export interface EntryCardProps {
  title: string;
  description?: string;
  /** Category trail, outermost first, e.g. ["react", "hooks"]. */
  trail: string[];
  /** Left side of the footer, e.g. ["6 min read", "Nov 30, 2026"]. */
  meta: string[];
  tags?: string[];
}

function titleSize(title: string): number {
  const length = title.length;
  if (length <= 22) return 88;
  if (length <= 36) return 76;
  if (length <= 56) return 64;
  return 54;
}

export async function renderEntryCard({
  title,
  description,
  trail,
  meta,
  tags = [],
}: EntryCardProps): Promise<ImageResponse> {
  const [mark, fonts] = await Promise.all([markSrc, loadOgFonts()]);
  const size = titleSize(title);
  const host = new URL(siteConfig.url).host;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: color.paper,
        color: color.ink,
        fontFamily: "Exo 2",
      }}
    >
      {/* Dashed guides at the edges of the measure, as on the landing page. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: GUIDE_X,
          right: GUIDE_X,
          borderLeft: `2px dashed ${color.rule}`,
          borderRight: `2px dashed ${color.rule}`,
        }}
      />

      {/* The mark again, drawn as outlines at poster scale and bled off the
          top-right corner, so the free space above a short title carries
          the brand instead of sitting empty. */}
      {/* biome-ignore lint/performance/noImgElement: Satori renders plain <img> only. */}
      <img
        src={outlineMark}
        width={330}
        height={248}
        alt=""
        style={{ position: "absolute", top: -34, right: -20 }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          padding: `52px ${GUIDE_X + 48}px 0`,
        }}
      >
        {/* Masthead: mark, name, and the category trail. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* biome-ignore lint/performance/noImgElement: Satori renders plain <img> only. */}
            <img src={mark} width={62} height={47} alt="" />
            <div
              style={{
                display: "flex",
                marginLeft: 16,
                fontSize: 38,
                fontWeight: 600,
                letterSpacing: -0.5,
              }}
            >
              stash
            </div>
            {trail.length > 0 && (
              <div
                style={{
                  display: "flex",
                  marginLeft: 18,
                  fontFamily: "JetBrains Mono",
                  fontSize: 24,
                  color: color.muted,
                }}
              >
                {trail.map((segment) => (
                  <div key={segment} style={{ display: "flex" }}>
                    <span style={{ color: color.rule, margin: "0 12px" }}>
                      /
                    </span>
                    <span>{segment}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Title and summary, set against the bottom of the free space so
            short titles sit near their metadata rather than floating. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            flexGrow: 1,
            paddingBottom: 40,
          }}
        >
          <div
            style={{
              display: "block",
              fontSize: size,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: -size * 0.02,
              lineClamp: 3,
              maxWidth: 940,
            }}
          >
            {title}
          </div>
          {description && (
            <div
              style={{
                display: "block",
                marginTop: 22,
                fontSize: 30,
                lineHeight: 1.35,
                color: color.muted,
                lineClamp: 2,
                maxWidth: 900,
              }}
            >
              {description}
            </div>
          )}
        </div>

        {/* Metadata line. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `2px dashed ${color.rule}`,
            padding: "24px 0 34px",
            fontFamily: "JetBrains Mono",
            fontSize: 22,
            color: color.muted,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {meta.map((item, index) => (
              <div key={item} style={{ display: "flex" }}>
                {index > 0 && (
                  <span style={{ margin: "0 14px", color: color.rule }}>·</span>
                )}
                <span>{item}</span>
              </div>
            ))}
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} style={{ marginLeft: 22, color: color.teal }}>
                #{tag}
              </span>
            ))}
          </div>
          <span style={{ color: color.ink, fontWeight: 500 }}>{host}</span>
        </div>
      </div>

      {/* The same teal base rule as the root card. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 10,
          display: "flex",
        }}
      >
        <div style={{ flexGrow: 1, backgroundColor: color.teal }} />
        <div style={{ width: 180, backgroundColor: color.tealSoft }} />
      </div>
    </div>,
    { ...OG_SIZE, fonts },
  );
}
