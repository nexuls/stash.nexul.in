/**
 * Open Graph image for the landing page (/).
 *
 * The front of the archive (`lib/og/site-card.tsx`): the same frame as the
 * entry and category cards, led by the brand rather than a title, so a link
 * to the site is told apart from a note. Only the note count and the
 * last-updated date come from the content, since platforms cache the image.
 */

import { buildArchiveIndex } from "@/lib/content/archive-index";
import { getAllEntries, getCategoryIndexes } from "@/lib/content/discovery";
import { renderSiteCard } from "@/lib/og/site-card";
import { OG_SIZE } from "@/lib/og/size";
import { siteConfig } from "@/lib/site-config";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = siteConfig.title;

export default async function Image() {
  const [entries, categoryIndexes] = await Promise.all([
    getAllEntries(),
    getCategoryIndexes(),
  ]);
  const index = buildArchiveIndex(entries, categoryIndexes);

  return renderSiteCard({
    tagline: "A personal archive of reusable engineering work.",
    meta: [
      `${index.noteCount} notes`,
      ...(index.lastUpdated ? [`updated ${index.lastUpdated}`] : []),
    ],
  });
}
