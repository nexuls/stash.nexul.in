/**
 * The share card for the landing page.
 *
 * Shares its frame with the entry card (paper, dashed guides, monospaced
 * footer, teal base rule) so the two read as one site, but leads with the
 * brand instead of a title: the full-colour mark and the wordmark on the left,
 * and on the right a short index of what a visitor will find inside.
 *
 * Platforms cache share images for a long time, so the card carries as little
 * that goes stale as it can: the index is fixed text, and only the note count
 * and last-updated date in the footer come from the content.
 *
 * Notable: Satori supports a subset of CSS. Every element with more than one
 * child must declare `display: flex`.
 */

import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og/fonts";
import { OG_SIZE } from "@/lib/og/size";
import { color, GUIDE_X, markSrc } from "@/lib/og/theme";
import { siteConfig } from "@/lib/site-config";

/**
 * What the archive holds, mostly in the words of the site description.
 * Fixed text on purpose; see the header.
 */
const CONTENTS = [
  "Code patterns",
  "Architecture notes",
  "Problems solved once",
  "Documentations",
];

export interface SiteCardProps {
  tagline: string;
  /** Left side of the footer, e.g. ["48 notes", "updated December 2, 2026"]. */
  meta: string[];
}

export async function renderSiteCard({
  tagline,
  meta,
}: SiteCardProps): Promise<ImageResponse> {
  const [mark, fonts] = await Promise.all([markSrc, loadOgFonts()]);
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

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          padding: `0 ${GUIDE_X + 48}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 16,
          }}
        >
          {/* Brand: mark, wordmark, and what the archive is. */}
          <div style={{ display: "flex", flexDirection: "column", width: 470 }}>
            {/* biome-ignore lint/performance/noImgElement: Satori renders plain <img> only. */}
            <img src={mark} width={148} height={111} alt="" />
            <div
              style={{
                display: "flex",
                marginTop: 14,
                fontSize: 136,
                fontWeight: 600,
                lineHeight: 1,
                letterSpacing: -4,
              }}
            >
              stash
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 18,
                fontSize: 30,
                lineHeight: 1.3,
                color: color.muted,
              }}
            >
              {tagline}
            </div>
          </div>

          {/* What is inside, as a short numbered index. */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 460,
              paddingLeft: 44,
              borderLeft: `2px dashed ${color.rule}`,
            }}
          >
            <div
              style={{
                display: "flex",
                marginBottom: 8,
                fontFamily: "JetBrains Mono",
                fontSize: 22,
                fontWeight: 500,
                color: color.teal,
              }}
            >
              What's kept here
            </div>
            {CONTENTS.map((item, index) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "18px 0",
                  borderBottom:
                    index < CONTENTS.length - 1
                      ? `2px dashed ${color.rule}`
                      : "none",
                }}
              >
                <span
                  style={{
                    width: 54,
                    flexShrink: 0,
                    fontFamily: "JetBrains Mono",
                    fontSize: 22,
                    color: color.muted,
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  style={{ fontSize: 32, fontWeight: 500, lineHeight: 1.15 }}
                >
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>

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
          </div>
          <span style={{ color: color.ink, fontWeight: 500 }}>{host}</span>
        </div>
      </div>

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
